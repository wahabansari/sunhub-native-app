# product-catalog Specification

## Purpose

Finding and viewing products that are sold directly at a fixed price.

## Requirements

### Requirement: Product listing

The app SHALL list only active, approved, in-stock products, newest first, in pages that load
as the person scrolls.

#### Scenario: End of a page

- **WHEN** the person reaches the end of the loaded products and more exist
- **THEN** the next page is loaded

### Requirement: Product filters

The app SHALL filter by availability, category, sub category, condition, shipping type,
compliance and brand, with panel wattage for panels and sector for inverters.

#### Scenario: Category without wattage

- **WHEN** the category changes from panels to another one
- **THEN** the wattage choice no longer applies

#### Scenario: Local pickup

- **WHEN** Local pickup is chosen
- **THEN** products offering FedEx or local pickup are also included

### Requirement: Search

The app SHALL search products or deals by a cleaned term of at most 80 characters.

#### Scenario: Search from home

- **WHEN** a term is submitted from the search screen
- **THEN** the chosen list opens filtered by that term

### Requirement: Product detail

The app SHALL show images, price per unit, stock, specifications, description, shipping and
compliance badges for a product.

#### Scenario: Opened from a list

- **WHEN** a product is opened from a list
- **THEN** its summary shows immediately while the full detail loads

#### Scenario: Product gone

- **WHEN** the product does not exist
- **THEN** the screen says "Product not found" and links back to products

### Requirement: Brand directory

The app SHALL list brands alphabetically, search them by name and open a brand's products.

#### Scenario: No match

- **WHEN** a brand search matches nothing
- **THEN** the screen says "No brands found"
