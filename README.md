# Water Abstraction System

![Build Status](https://github.com/DEFRA/water-abstraction-system/actions/workflows/ci.yml/badge.svg?branch=main)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=DEFRA_water-abstraction-system&metric=sqale_rating)](https://sonarcloud.io/dashboard?id=DEFRA_water-abstraction-system)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=DEFRA_water-abstraction-system&metric=coverage)](https://sonarcloud.io/dashboard?id=DEFRA_water-abstraction-system)
[![shai-hulud-detect](https://github.com/DEFRA/water-abstraction-system/actions/workflows/shai-hulud-detect.yml/badge.svg)](https://github.com/DEFRA/water-abstraction-system/actions/workflows/shai-hulud-detect.yml)
[![Licence](https://img.shields.io/badge/Licence-OGLv3-blue.svg)](http://www.nationalarchives.gov.uk/doc/open-government-licence/version/3)

A Node.js web app built using [Hapi](https://hapi.dev/). Designed and built specifically as the internal-facing app for the Water Resource Licencing service to help users to manage the service.

It's partner is the external-facing app [water-abstraction-external](https://github.com/DEFRA/water-abstraction-external), which is used by external users to manage their licences and submit abstraction returns.

Both are powered by the shared functionality contained in the [water-abstraction-engine](https://github.com/DEFRA/water-abstraction-engine).

## Prerequisites

Make sure you already have:

- [Node.js v24.\*](https://nodejs.org/en/)
- [PostgreSQL v15](https://www.postgresql.org/)

## Running locally

This is one of a number of apps that make up the Water Resource Licencing service. Because of the service's complex infrastructure there is a separate project available that will build a fully working WRLS environment, using [Docker](https://docs.docker.com/get-docker/). We recommend reaching out to the [Water Abstraction team](https://github.com/orgs/DEFRA/teams/water-abstraction) and requesting access to **wal-dev-environment** if you need to get this project up and running.

## Configuration

> This is automatically setup when running locally using **wal-dev-environment**

Any configuration is expected to be driven by environment variables when the service is run in production as per [12 factor app](https://12factor.net/config).

However when running locally in development mode or in test it makes use of the [Dotenv](https://github.com/motdotla/dotenv) package, provided via the [water-abstraction-engine](https://github.com/DEFRA/water-abstraction-engine) dotenv wrapper (`water-abstraction-engine/wrappers/dotenv.wrapper.js`) so its version is maintained in one place. This is a shim that will load values stored in a `.env` file into the environment which the service will then pick up as though they were there all along.

Check out [.env.example](/.env.example) for details of the required things you'll need in your `.env` file.

Refer to the [config files](config) for details of all the configuration used.

## Scaffolding

We use a set of tooling referred to as [Scaffolding](https://github.com/DEFRA/water-abstraction-engine/blob/main/bin/templates/README.md) to generate boilerplate templates. This system is designed for ongoing use to ensure consistency and alignment with our project standards whenever features / journeys are added.

## License

THIS INFORMATION IS LICENSED UNDER THE CONDITIONS OF THE OPEN GOVERNMENT LICENCE found at:

<http://www.nationalarchives.gov.uk/doc/open-government-licence/version/3>

The following attribution statement MUST be cited in your products and applications when using this information.

> Contains public sector information licensed under the Open Government license v3

### About the license

The Open Government Licence (OGL) was developed by the Controller of Her Majesty's Stationery Office (HMSO) to enable information providers in the public sector to license the use and re-use of their information under a common open licence.

It is designed to encourage use and re-use of information freely and flexibly, with only a few conditions.
