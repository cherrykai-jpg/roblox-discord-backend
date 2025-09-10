const express = require("express");
const { Client, GatewayIntentBits } = require("discord.js");

// Node 22+ has global fetch, no need for node-fetch
const app = express();
app.use(express.json());

// ---- DISCORD BOT ----
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

// === Hardcode your bot token here ===
const DISCORD_TOKEN = "MTQxNTE1MTQ4NjYyMjc2NTEwNg.GqrCLU.kiTKc90bF3AFCJEtO0PKL90jIMGKX-dqPqUHx8"; // replace with your bot token
const prefix = "!";

// Handle Discord commands
client.on("messageCreate", async (message) => {
    if (!message.content.startsWith(prefix) || message.author.bot) return;

    const args = message.content.slice(prefix.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    try {
        // ====== KILL ======
        if (command === "kill") {
            const username = args[0];
            if (!username) return message.reply("❌ Provide a username!");
            console.log("Sending kill request for", username);

            await fetch("http://localhost:3000/kill", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username }),
            });

            message.channel.send(`💀 Sent kill request for **${username}**`);
        }

        // ====== BAN ======
        if (command === "ban") {
            const username = args[0];
            if (!username) return message.reply("❌ Provide a username!");
            console.log("Sending ban request for", username);

            await fetch("http://localhost:3000/ban", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username }),
            });

            message.channel.send(`⛔ Ban request queued for **${username}**`);
        }

        // ====== DATA ======
        if (command === "data") {
            const username = args[0];
            const key = args[1];
            const value = args[2];
            if (!username || !key || !value)
                return message.reply("❌ Usage: `!data <username> <key> <value>`");

            console.log("Sending data request for", username, key, value);

            await fetch("http://localhost:3000/data", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, key, value }),
            });

            message.channel.send(
                `📦 Sent data for **${username}** → ${key}: ${value}`
            );
        }
    } catch (err) {
        console.error("Error handling command:", err);
        message.reply("❌ Failed to send request to backend.");
    }
});

// Login bot
client.login(DISCORD_TOKEN);

// ---- BACKEND QUEUES ----
let killQueue = [];
let banQueue = [];
let dataQueue = [];

// ---- POST ENDPOINTS ----
app.post("/kill", (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).send("No username provided");
    killQueue.push(username);
    res.send(`Kill request queued for ${username}`);
});

app.post("/ban", (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).send("No username provided");
    banQueue.push(username);
    res.send(`Ban request queued for ${username}`);
});

app.post("/data", (req, res) => {
    const { username, key, value } = req.body;
    if (!username || !key || !value) return res.status(400).send("Invalid data");
    dataQueue.push({ username, key, value });
    res.send(`Data queued for ${username}: ${key} = ${value}`);
});

// ---- GET ENDPOINTS (Roblox polls these) ----
app.get("/get-kills", (req, res) => {
    const queue = [...killQueue];
    killQueue = [];
    res.json(queue);
});

app.get("/get-bans", (req, res) => {
    const queue = [...banQueue];
    banQueue = [];
    res.json(queue);
});

app.get("/get-data", (req, res) => {
    const queue = [...dataQueue];
    dataQueue = [];
    res.json(queue);
});

// ---- Start backend server ----
app.listen(3000, () => console.log("✅ Backend running on http://localhost:3000"));


