const calculateSavings = ({
    kmsTravelled,
    timeUnits,
}) => {

    var esc_vars = {
        diesel_price_incl_gst:1.842,
        electricity_price:0.26,
        diesel_efficiency:12,
        ev_efficiency:53.5,
        diesel_ruc_per_km:0.167,
        ev_ruc_per_km:0,
        diesel_maint_per_km:0.0746,
        ev_maint_per_km:0.0364,
        ev_purchase_premium:63910,
        show_1y:1,
        show_3y:1,
        show_5y:1,
        include_fuel_energy:1,
        include_ruc:1,
        include_maintenance:1,
        include_premium:1}

    // Calculate fuel/energy costs per km
    const dieselFuelCostPerKm = esc_vars.diesel_price_incl_gst / esc_vars.diesel_efficiency;
    const evEnergyCostPerKm = esc_vars.electricity_price / esc_vars.ev_efficiency;

    // Calculate total operating cost per km for each vehicle type
    const dieselOperatingCostPerKm = dieselFuelCostPerKm + 
                                    esc_vars.diesel_ruc_per_km + 
                                    esc_vars.diesel_maint_per_km;
    
    const evOperatingCostPerKm = evEnergyCostPerKm + 
                                esc_vars.ev_ruc_per_km + 
                                esc_vars.ev_maint_per_km;

    // Calculate savings per km
    const savingsPerKm = dieselOperatingCostPerKm - evOperatingCostPerKm;

    // Convert time units to multiplier for annual calculations
    let timeMultiplier;
    let periodLabel;
    
    switch(timeUnits.toLowerCase()) {
        case 'week':
        case 'weekly':
            timeMultiplier = 52; // weeks per year
            periodLabel = 'weekly';
            break;
        case 'month':
        case 'monthly':
            timeMultiplier = 12; // months per year
            periodLabel = 'monthly';
            break;
        case 'year':
        case 'yearly':
        case 'annual':
            timeMultiplier = 1;
            periodLabel = 'yearly';
            break;
        default:
            throw new Error('Invalid time unit. Use "week", "month", or "year"');
    }

    // Calculate total annual kilometers
    const annualKms = kmsTravelled * timeMultiplier;

    // Calculate savings for the specified period
    const periodSavings = savingsPerKm * kmsTravelled;
    
    // Calculate annual savings
    const annualSavings = savingsPerKm * annualKms;

    // Calculate 10-year savings
    const tenYearSavings = annualSavings * 10;
    
    // Calculate net 10-year savings (after EV premium cost)
    const netTenYearSavings = tenYearSavings - esc_vars.ev_purchase_premium;

    // Calculate payback period (years) for EV premium
    const paybackPeriod = esc_vars.ev_purchase_premium / annualSavings;

    // Breakdown of cost components
    const breakdown = {
        diesel: {
            fuelCostPerKm: dieselFuelCostPerKm,
            rucPerKm: esc_vars.diesel_ruc_per_km,
            maintenancePerKm: esc_vars.diesel_maint_per_km,
            totalPerKm: dieselOperatingCostPerKm,
            periodCost: dieselOperatingCostPerKm * kmsTravelled,
            annualCost: dieselOperatingCostPerKm * annualKms
        },
        ev: {
            energyCostPerKm: evEnergyCostPerKm,
            rucPerKm: esc_vars.ev_ruc_per_km,
            maintenancePerKm: esc_vars.ev_maint_per_km,
            totalPerKm: evOperatingCostPerKm,
            periodCost: evOperatingCostPerKm * kmsTravelled,
            annualCost: evOperatingCostPerKm * annualKms,
            purchasePremium: esc_vars.ev_purchase_premium
        }
    };

    return {
        period: periodLabel,
        kmsTravelled: kmsTravelled,
        annualKms: annualKms,
        savingsPerKm: savingsPerKm,
        periodSavings: periodSavings,
        annualSavings: annualSavings,
        tenYearSavings: tenYearSavings,
        netTenYearSavings: netTenYearSavings,
        paybackPeriod: paybackPeriod,
        breakdown: breakdown,
        summary: {
            message: `By switching from diesel trucks to EVs, you can save $${periodSavings.toFixed(2)} per ${periodLabel.slice(0, -2)} (${kmsTravelled} km), or $${annualSavings.toFixed(2)} annually (${annualKms} km). Over 10 years, you'll save $${netTenYearSavings.toFixed(0)} net after the EV premium cost.`
        }
    };
}

