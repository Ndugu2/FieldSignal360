# Decoupled FieldSignal 360 Seasonal Summary Report (R)
# Uses base R + jsonlite (optional fallback note below) to export Excel-ready CSV.
#
# Run:
#   Rscript analytics/seasonal_report.R

if (!requireNamespace("jsonlite", quietly = TRUE)) {
  stop("Install jsonlite once with: install.packages('jsonlite')")
}

input_path <- "analytics/sample_market_prices.json"
output_path <- "analytics/seasonal_summary.csv"

df <- jsonlite::fromJSON(input_path)

summary_df <- do.call(
  rbind,
  lapply(split(df, df$crop), function(sub) {
    sub <- sub[order(sub$month), ]
    first_price <- sub$price_ugx[1]
    last_price <- sub$price_ugx[nrow(sub)]
    data.frame(
      crop = sub$crop[1],
      category = sub$category[1],
      hub = sub$district[1],
      months = nrow(sub),
      min_ugx = min(sub$price_ugx),
      avg_ugx = round(mean(sub$price_ugx), 0),
      max_ugx = max(sub$price_ugx),
      period_growth_pct = round(((last_price - first_price) / first_price) * 100, 1),
      stringsAsFactors = FALSE
    )
  })
)

write.csv(summary_df, output_path, row.names = FALSE)
cat("Exported seasonal summary to", output_path, "\n")
print(summary_df, row.names = FALSE)
