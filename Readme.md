# Introduction

This is repo contains an intentionally vulnerable bank site for practice purposes. It's a fairly simple set to work around, since no microservices are involved. The main vulnerabilities include (spoilers):
- SQL injections
- Command injection
- Privilege Escalation

There might be more vulnerabilities, so please reach out by creating an issue if a different vuln is found to update this readme file and to teach me as well. 

# Stack

This repo uses **MySql** as a database, **Express** and **NodeJS** for the backend, and **React JS** for the frontend. It should be easy enough to notice the vulnerabilities since they're all in the (server.js)[/backend/server.js] file. There are docker files included, and a docker-compose file for easy setup on local  environments as well as access to the Privilege escalation paths

# Requirements

- NodeJs
- MySql
- Docker (For *SSHOLE and "Safe" testing)

The requirements can also be easily installed as docker containers especially mysql for the database.

# How to run the app

## Step 1:
Check the  [example env](/backend/.example.env) and fill it with the necessary info of your choice in a .env file where the .example.env file lives (square brackets ([]) mark placeholders). Do this for both the backend and the database because they both have the .example.env file.

## Step 2:
Run `docker compose up -d` to run the full app in one go.


It was fun working on this and there's no point in trying to break it if you're not having fun. So please, **HAVE FUN**

**#HACK THE PLANET** (ethically of course)