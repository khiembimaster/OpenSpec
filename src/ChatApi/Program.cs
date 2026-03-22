using Marten;
using Marten.Events.Projections;
using ServiceDefaults;
using Wolverine;
using Wolverine.Http;
using Wolverine.Marten;
using ChatApi.Copilot;
using ChatApi.Hubs;

var builder = WebApplication.CreateBuilder(args);

builder.AddServiceDefaults();
builder.Services.AddOpenApi();
builder.Services.AddSignalR();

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

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

// Map Wolverine HTTP endpoints
app.MapWolverineEndpoints();

// Map SignalR hub for chat streaming
app.MapHub<ChatHub>("/hubs/chat");

app.Run();
