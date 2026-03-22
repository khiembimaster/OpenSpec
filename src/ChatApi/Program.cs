using Marten;
using Marten.Events.Projections;
using ServiceDefaults;
using Wolverine;
using Wolverine.Http;
using Wolverine.Http.FluentValidation;
using Wolverine.Marten;
using ChatApi.Consent;
using ChatApi.Conversations;
using ChatApi.Policy;
using ChatApi.RiskEvents;
using ChatApi.Copilot;
using ChatApi.Hubs;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddOpenApi();
builder.Services.AddSignalR();
builder.Services.AddWolverineHttp();

var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddPolicy("MobileApp", policy =>
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials()); // required for SignalR WebSocket handshake
});

// Register CopilotClient as a hosted singleton
builder.Services.AddSingleton<CopilotClientService>();
builder.Services.AddHostedService(sp => sp.GetRequiredService<CopilotClientService>());
builder.Services.AddSingleton<CopilotSessionManager>();
builder.Services.AddScoped<SessionEventForwarder>();
builder.Services.AddScoped<AuditEventHandler>();

// Configure Marten: PostgreSQL document store + event store
var connectionString = builder.Configuration.GetConnectionString("insurancedb")!;
builder.Services.AddMarten(opts =>
{
    opts.Connection(connectionString);
    opts.DatabaseSchemaName = "insurance";

    // Use identity map for aggregates (performance optimization)
    opts.Projections.UseIdentityMapForAggregates = true;

    // Inline snapshot projections so aggregates are stored as documents for queries
    opts.Projections.Snapshot<ConsentRecord>(SnapshotLifecycle.Inline);
    opts.Projections.Snapshot<PolicyDocument>(SnapshotLifecycle.Inline);
    opts.Projections.Snapshot<PolicyKnowledge>(SnapshotLifecycle.Inline);
    opts.Projections.Snapshot<RiskEvent>(SnapshotLifecycle.Inline);
    opts.Projections.Snapshot<Conversation>(SnapshotLifecycle.Inline);
})
.UseLightweightSessions()
.IntegrateWithWolverine(opts =>
{
    opts.UseFastEventForwarding = true;
});

// Configure Wolverine
builder.Host.UseWolverine(opts =>
{
    opts.Policies.AutoApplyTransactions();
});

var app = builder.Build();

app.MapDefaultEndpoints();
app.UseCors("MobileApp"); // must come before endpoint mapping

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}
else
{
    app.UseHttpsRedirection();
}

// Map Wolverine HTTP endpoints
app.MapWolverineEndpoints(opts => opts.UseFluentValidationProblemDetailMiddleware());

// Map SignalR hub for chat streaming
app.MapHub<ChatHub>("/hubs/chat");

app.Run();
