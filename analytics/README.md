# FieldSignal 360 — Decoupled Analytics (Python & R)

These scripts run independently from the Next.js web app so data science and seasonal reporting never block production requests.

## Python Forecast (zero external dependencies)
```bash
python analytics/price_forecast.py
```
Outputs `analytics/forecast_output.json` with 3-month moving averages, next-month estimates, and demand signals for Eastern Uganda hubs.

## R Seasonal Summary (Excel-ready CSV)
```bash
Rscript analytics/seasonal_report.R
```
Outputs `analytics/seasonal_summary.csv` with min/avg/max prices and period growth per crop.
