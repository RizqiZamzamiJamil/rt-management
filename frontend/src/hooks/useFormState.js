import { useMemo, useState } from "react";

export function useFormState(initialValues, validate) {
    const initialTouched = useMemo(
        () =>
            Object.keys(initialValues).reduce((current, key) => {
                current[key] = false;
                return current;
            }, {}),
        [initialValues],
    );

    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState(initialTouched);

    const updateField = (name, value) => {
        const nextValues = { ...values, [name]: value };
        setValues(nextValues);
        setTouched((current) => ({ ...current, [name]: true }));
        setErrors(validate(nextValues));
    };

    const reset = (nextValues = initialValues) => {
        setValues(nextValues);
        setErrors({});
        setTouched(
            Object.keys(nextValues).reduce((current, key) => {
                current[key] = false;
                return current;
            }, {}),
        );
    };

    const validateAll = () => {
        const nextErrors = validate(values);
        setErrors(nextErrors);
        setTouched(
            Object.keys(values).reduce((current, key) => {
                current[key] = true;
                return current;
            }, {}),
        );

        return Object.keys(nextErrors).length === 0;
    };

    const getError = (name) => (touched[name] ? errors[name] : "");

    return {
        values,
        errors,
        touched,
        setValues,
        setErrors,
        setTouched,
        updateField,
        reset,
        validateAll,
        getError,
    };
}
