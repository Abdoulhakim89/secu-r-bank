# Introduction

This is repo contains an intentionally vulnerable bank site for practice purposes. It's a fairly simple set to work around, since no microservices are involved. The main vulnerabilities include:
- SQL injections
- Command injection
- Broken Auth (through a vulnerable docker container that is vulnerable to *SSHOLE)

# Stack

This repo uses **MySql** as a database, **Express** and **NodeJS** for the backend, and **React JS** for the frontend. It should be easy enough to notice the vulnerabilities since they're all in the (server.js)[/backend/server.js] file. There are docker files included, and a docker-compose file for easy setup on local  environments as well as access to the *SSHOLE vulnerability.

# Requirements

- NodeJs
- MySql
- Docker (For *SSHOLE and "Safe" testing)

The requirements can also be easily installed as docker containers especially mysql for the database.


It was fun working on this and there's no point in trying to break the system if you're not having fun. So please, **HAVE FUN**

**#HACK THE PLANET**