var builder = DistributedApplication.CreateBuilder(args);

var postgres = builder.AddPostgres("postgres")
    .WithImage("pgvector/pgvector")
    .WithImageTag("pg17")
    .WithLifetime(ContainerLifetime.Persistent);

var insuranceDb = postgres.AddDatabase("insurancedb");

var redis = builder.AddRedis("redis")
    .WithLifetime(ContainerLifetime.Persistent);

var chatApi = builder.AddProject<Projects.ChatApi>("chatapi")
    .WithReference(insuranceDb)
    .WaitFor(insuranceDb)
    .WithReference(redis)
    .WaitFor(redis);

builder.AddJavaScriptApp("mobileapp", "../MobileApp")
    .WithNpm()
    .WithReference(chatApi)
    .WaitFor(chatApi)
    .WithRunScript("start");

builder.Build().Run();
