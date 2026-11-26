---
license: cc-by-4.0
pretty_name: African Money Data
language:
  - en
tags:
  - finance
  - africa
  - tax
  - payroll
  - mobile-money
  - economics
size_categories:
  - 1K<n<10K
configs:
  - config_name: paye_bands
    data_files: data/paye-bands.csv
  - config_name: paye_deductions
    data_files: data/paye-deductions.csv
  - config_name: mobile_money_tariffs
    data_files: data/mobile-money-tariffs.csv
  - config_name: bank_transfer_fees
    data_files: data/bank-transfer-fees.csv
  - config_name: sacco_dividends
    data_files: data/sacco-dividends.csv
  - config_name: indicators
    data_files: data/indicators.csv
  - config_name: kenya_car_crsp
    data_files: data/kenya-car-crsp.csv
---

# African Money Data

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24561517.svg)](https://doi.org/10.5281/zenodo.24561517)

Open data on the money rules people across Africa deal with every day: what comes off a payslip, what a mobile money transfer costs, and what the central bank and inflation are doing.

- **PAYE and income tax bands** for 12 countries: Kenya, Uganda, Tanzania, Nigeria, Ghana, South Africa, Zambia, Zimbabwe, Botswana, Namibia, Lesotho and Malawi.
- **Payroll deductions, reliefs and allowances** that feed into PAYE: social security, health insurance and housing levies.
- **Mobile money charges** for sending, withdrawing and paying in Kenya, Uganda, Tanzania, Ghana, Zambia, Zimbabwe, Botswana and Lesotho, band by band.
- **Bank transfer fees**: PesaLink charges by Kenyan bank.
- **SACCO dividends** and deposit interest rates for leading Kenyan SACCOs.
- **Kenya vehicle CRSP**: KRA's Current Retail Selling Prices, which import duty is worked out from.
- **Central bank indicators**: policy rates, inflation and Treasury bill yields, every reading with its source.

Every row says when it was last checked against the official source and links to the SwiftPesa page it comes from, which lists those sources (revenue authorities, central banks, mobile money operators).

The data is updated weekly from the [SwiftPesa Open Data API](https://swiftpesa.co.ke/developers/), which powers the calculators on [swiftpesa.co.ke](https://swiftpesa.co.ke/). Each change is tagged as a release and archived on [Zenodo](https://doi.org/10.5281/zenodo.24561517). Mirrors: [Hugging Face](https://huggingface.co/datasets/swiftpesa/african-money-data) and Kaggle.

## Files

| File | What's in it |
|---|---|
| `data/paye-bands.csv` | One row per tax band: `band_from`, `band_to` (empty = no upper limit), `rate` as a decimal |
| `data/paye-deductions.csv` | Deductions, reliefs and allowances. `brackets` is JSON where a deduction is tiered |
| `data/mobile-money-tariffs.csv` | One row per amount band and transaction type. `fee` is flat; `fee_pct` is a percentage capped at `fee_cap`; `not_allowed` marks transactions that aren't possible at that amount |
| `data/bank-transfer-fees.csv` | Fees by bank and amount band, with the tax (`tax_rate`) added unless `tax_included` |
| `data/sacco-dividends.csv` | Dividend on share capital and interest on deposits, in percent |
| `data/indicators.csv` | Policy rate, inflation, 91- and 364-day Treasury bills, in percent, with `as_of` dates and sources |
| `data/kenya-car-crsp.csv` | KRA CRSP schedule: make, model, engine cc, fuel (`p` petrol, `d` diesel, `e` electric), body, drive, transmission, `crsp_kes` |
| `data/calculators.json` | Everything above in full, with each calculator's complete rules, inputs and official sources |
| `datapackage.json` | [Frictionless Data](https://frictionlessdata.io/) descriptor |

Rates in the rules are decimals (`0.3` = 30%) unless the column name says `pct`. Amounts are in the local currency shown in each row.

## Live API

The same data plus calculations, with no key needed. Every calculation includes a plain-English summary:

```bash
curl -L "https://swiftpesa.co.ke/api/open/v1/paye/kenya/?gross=150k"
# "On KES 150,000 a month you take home KES 103,618.15: KES 33,526.85 income tax and
#  KES 12,855 in NSSF, SHIF, Housing levy. Effective tax rate 22.4%, marginal rate 30%."

curl -L "https://swiftpesa.co.ke/api/open/v1/mobile-money/ghana/?amount=500"
curl -L "https://swiftpesa.co.ke/api/open/v1/countries/south-africa/"
```

Docs: https://swiftpesa.co.ke/developers/ · OpenAPI: https://swiftpesa.co.ke/api/open/v1/openapi.json

## Licence and credit

[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Use it for anything, commercial or not, as long as you credit SwiftPesa with a link:

```html
Source: <a href="https://swiftpesa.co.ke/developers/">SwiftPesa</a>
```

If you show figures for one calculator, link to that calculator's page instead (the `source_page` column). For papers, cite the DOI [10.5281/zenodo.24561517](https://doi.org/10.5281/zenodo.24561517) (always the latest version) or use `CITATION.cff`.

The scripts in this repository are MIT licensed.

## Accuracy

Rates change. We recheck each calculator when its rules change and record the date in `verified_at`, but always confirm with the official source before filing tax or paying. Found something out of date? Open an issue with a link to the official notice.
