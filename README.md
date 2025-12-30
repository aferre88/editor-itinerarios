# Itineraries JSON Editor

This project is a simple editor for the JSON files used by the Itinerarios frontend (https://github.com/aferre88/itinerarios). The JSON edited here contains the structured data that the Itinerarios project displays to users — for example, lists of master's programs available depending on the degree studied.

## Purpose

The editor's purpose is to make it easier to create, modify and validate the JSON data consumed by the Itinerarios viewer so the information is presented in a friendly and organized way to end users.

## Features

- Edit itineraries and degree-related data in JSON format
- Basic validation and formatting to keep the file consistent
- Structure the data so the Itinerarios frontend can show which master's programs a student can access based on their studied degree

## JSON structure (example)

The exact schema is defined by the Itinerarios frontend. A minimal illustrative example can be found in the Itinerarios repository: https://github.com/aferre88/itinerarios/blob/main/public/info.json.example

For the authoritative schema and field definitions, consult the Itinerarios repository: https://github.com/aferre88/itinerarios

## How to use

1. Open the JSON file with this editor.
2. Edit or add itinerary entries following the expected structure.
3. Validate JSON formatting and required fields if the editor provides validation.
4. Save the file and place it where the Itinerarios frontend expects to load it.

## Contributing

Contributions and bug reports are welcome. For schema changes, coordinate with the Itinerarios frontend so both sides remain compatible.

Please let me know if you are using this project elsewhere.