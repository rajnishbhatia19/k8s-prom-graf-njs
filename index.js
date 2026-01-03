import express from "express";
//const express = require("express");

import client from "prom-client";

const PORT = process.env.PORT || 3001;

const app= express();
app.use(express.json());


//How frequently we want to capture the metrics - Give 5000 milliseconds for example
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({timeout: 5000 });

// With prometheus we get the /metrics endpoint to scrape the metrics but no visualization
// With Grafana we can visualize the metrics 
app.get("/metrics", async(req,res)=> {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
})
app.get("/", (req, res) => {
    res.send("Node.js Monitoring in Kubernetes using Prometheus and Grafana");
});

app.listen(PORT, () => {
    console.log(`App listening on port ${PORT}`);
})

