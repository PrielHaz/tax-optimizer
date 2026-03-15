# We get exact results as in:
# https://lazyinvestor.co.il/realtax/
# BlogPost
def calculate_tax_benefit(
    initial_deposit,
    monthly_deposit,
    years,
    annual_return,
    annual_inflation,
    tax_rate=0.25,
):
    months = years * 12
    # We need to take square root of 12 to get like if we apply the power of: monthly_return
    # 12 times we whould get the annual return!
    monthly_return = (1 + annual_return) ** (1 / 12) - 1
    monthly_inflation = (1 + annual_inflation) ** (1 / 12) - 1

    # 1. חישוב שווי תיק נומינלי (ברוטו)
    # שווי ההפקדה הראשונית + שווי סדרת ההפקדות החודשיות
    # fv is the future value of the initial deposit and the monthly deposits
    fv_initial = initial_deposit * (1 + monthly_return) ** months
    # Future value of a series of monthly deposits (ordinary annuity formula)
    fv_monthly = monthly_deposit * ((1 + monthly_return) ** months - 1) / monthly_return
    total_fv = fv_initial + fv_monthly

    # 2. חישוב סך ההפקדות (קרן נומינלית)
    total_invested = initial_deposit + (monthly_deposit * months)

    # 3. חישוב קרן מתואמת מדד (הגנה אינפלציונית)
    # כל שקל שהופקד מוצמד למדד מרגע הפקדתו
    # Calculating the Inflation Adjusted (הערך הריאלי) of first deposit and monthly deposits:
    adj_initial = initial_deposit * (1 + monthly_inflation) ** months
    # Lets use with the annuity formula since first deposit "took" all inflation of all months,
    # where the last ones took only few... so we calc the real value of the monthly
    # deposits where each deposit grows with inflation according to when it entered.
    # The last month not taking the inflation so its +monthly_deposit.
    # The month before(months-1) takes 1 inflation month so: monthly_deposit * (1 + monthly_inflation)^1
    # Then the month before(months-2) takes 2 inflation months so: monthly_deposit * (1 + monthly_inflation)^2
    # The sum is: monthly_deposit * (1 + monthly_inflation)^0 + monthly_deposit * (1 + monthly_inflation)^1 + ... + monthly_deposit * (1 + monthly_inflation)^(months-1)
    # Its a geometric series with n=months, a=monthly_deposit and r=(1 + monthly_inflation), so we can use the formula for the sum of a geometric series: S_n = a * (r^n - 1) / (r - 1)
    adj_monthly = (
        monthly_deposit * ((1 + monthly_inflation) ** months - 1) / monthly_inflation
    )
    # ערך הקרן(הפקדה ראשונית וחודשיות) כעת בהתחשב באינפלציה היא:
    total_adjusted_basis = adj_initial + adj_monthly

    # 4. חישוב מיסים
    total_nominal_profit = total_fv - total_invested
    nominal_tax = total_nominal_profit * tax_rate

    # מס ריאלי משולם רק על הרווח שמעבר לקרן המתואמת
    real_profit = max(0, total_fv - total_adjusted_basis)
    real_tax = real_profit * tax_rate

    tax_saving = nominal_tax - real_tax

    return {
        "total_value": round(total_fv),
        "nominal_profit": round(total_nominal_profit),
        "nominal_tax": round(nominal_tax),
        "real_tax": round(real_tax),
        "tax_saving": round(tax_saving),
    }


# הרצה עבור המקרה של 5 שנים
initial_deposit = 100000  # הפקדה ראשונית
monthly_deposit = 1000  # הפקדה חודשית
years = 30
annual_return = 0.09  # תשואה שנתית ממוצעת
annual_inflation = 0.03  # אינפלציה שנתית ממוצעת
results_5 = calculate_tax_benefit(
    initial_deposit, monthly_deposit, years, annual_return, annual_inflation
)

print(f"--- תוצאות ל-5 שנים ---")
print(f'שווי תיק סופי: {results_5["total_value"]:,} ש"ח')
print(f'רווח נומינלי: {results_5["nominal_profit"]:,} ש"ח')
print(f'מס נומינלי (25% מהרווח): {results_5["nominal_tax"]:,} ש"ח')
print(f'מס ריאלי (אחרי הצמדה): {results_5["real_tax"]:,} ש"ח')
print(f'החיסכון במס: {results_5["tax_saving"]:,} ש"ח')
