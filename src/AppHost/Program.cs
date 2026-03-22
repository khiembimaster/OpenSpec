var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("postgres")
    .WithImage("pgvector/pgvector")
    .WithImageTag("pg17")
    .WithLifetime(ContainerLifetime.Persistent);

var insuranceDb = postgres.AddDatabase("insurancedb");

var chatApi = builder.AddProject<Projects.ChatApi>("chatapi")
    .WithReference(insuranceDb)
    .WaitFor(insuranceDb);

builder.AddJavaScriptApp("mobileapp", "../MobileApp")
    .WithNpm()
    .WithReference(chatApi)
    .WithEnvironment("EXPO_PUBLIC_CHATAPI_URL", chatApi.GetEndpoint("http"))
    .WaitFor(chatApi)
    .WithRunScript("start");

builder.Build().Run();
