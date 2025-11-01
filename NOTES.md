# Missing Features & Room for Improvement

## Missing Features

- API Rate limit
- Swagger UI
- Caching

## Improvements

- More complex authentication and authorization
- Queue for insert/update database records
- Radius-based search

## Known Limitations

- The data retrieved from api.data.gov.sg lacks essential fields such as latitude and longitude, which prevents the cron job from performing upserts and limits it to updating only existing records in the database.
