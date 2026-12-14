# storefronts Specification

## Purpose

Discovering sellers, viewing their public pages and showing finished projects.

## Requirements

### Requirement: Store directory

The app SHALL list storefronts in pages, search them, sort by newest, popular or name and
filter by service.

#### Scenario: Sorting

- **WHEN** A to Z is chosen
- **THEN** stores are ordered by title

### Requirement: Saved stores

The app SHALL let a signed-in person save and unsave stores and list them.

#### Scenario: Guest saves a store

- **WHEN** a guest taps save
- **THEN** the sign-in sheet appears

### Requirement: Public storefront

The app SHALL show an enabled seller's cover, logo, about, vision, services, coverage area,
contact details and projects.

#### Scenario: No public storefront

- **WHEN** the seller has no enabled storefront
- **THEN** the screen says "Storefront not available"

### Requirement: Project management

The app SHALL let only the storefront owner add, edit and remove projects. A project needs a
title, service and location.

#### Scenario: Visitor view

- **WHEN** someone else views a project
- **THEN** no edit or remove action is shown
