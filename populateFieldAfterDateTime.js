const inputValueSetter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value"
).set;

function populateFieldAfterDateTime(fieldName, textValue, dateTime) {
    console.log(`[populateFieldAfterDateTime] Starting for field: ${fieldName}`);

    const targetDateTime =
        dateTime instanceof Date
            ? dateTime
            : new Date(dateTime.replace(" ", "T"));

    if (isNaN(targetDateTime.getTime())) {
        console.error("[populateFieldAfterDateTime] Invalid date:", dateTime);
        return;
    }

    console.log(
        `[populateFieldAfterDateTime] Target time: ${targetDateTime.toLocaleString()}`
    );

    function populate() {
        if (new Date() < targetDateTime) {
            return false;
        }

        const field = document.querySelector(
            `input[name="${fieldName}"]`
        );

        if (!field) {
            console.warn(`[populateFieldAfterDateTime] Field not found: ${fieldName}`);
            return false;
        }

        // Set value using the native setter so frameworks detect the change
        inputValueSetter.call(field, textValue);

        // Notify the page that the value changed
        field.dispatchEvent(
            new InputEvent("input", {
                bubbles: true,
                data: textValue,
                inputType: "insertText"
            })
        );

        field.dispatchEvent(
            new Event("change", {
                bubbles: true
            })
        );

        console.log("[populateFieldAfterDateTime] ✓ Field populated");
        console.log("Current value:", field.value);

        return true;
    }

    // Populate immediately if the target time has already passed
    if (populate()) {
        return;
    }

    // Otherwise schedule it
    const delay = targetDateTime.getTime() - Date.now();

    console.log(
        `[populateFieldAfterDateTime] Scheduled in ${Math.round(
            delay / 1000
        )} seconds`
    );

    setTimeout(populate, delay);

    // Safety check in case the page sleeps or timers drift
    const interval = setInterval(() => {
        if (populate()) {
            clearInterval(interval);
        }
    }, 5000);
}

try {
    populateFieldAfterDateTime(fieldName, textValue, dateTime);
} catch (err) {
    console.error(err);
}
// Export for module usage
export { populateFieldAfterDateTime };

