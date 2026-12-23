"use client";

import * as React from "react";
import {
    Controller,
    FormProvider,
    useFormContext,
    type ControllerProps,
    type FieldPath,
    type FieldValues,
} from "react-hook-form";

const Form = FormProvider;

const FormFieldContext = React.createContext<{
    name: string;
}>({ name: "" });

function FormField<
    TFieldValues extends FieldValues,
    TName extends FieldPath<TFieldValues>
>(props: ControllerProps<TFieldValues, TName>) {
    return (
        <FormFieldContext.Provider value={{ name: props.name }}>
            <Controller {...props} />
        </FormFieldContext.Provider>
    );
}

function useFormField() {
    const { name } = React.useContext(FormFieldContext);
    const { getFieldState, formState } = useFormContext();
    const fieldState = getFieldState(name, formState);

    return {
        name,
        ...fieldState,
    };
}

function FormItem(props: React.ComponentProps<"div">) {
    return <div className="space-y-2" {...props} />;
}

function FormLabel(props: React.ComponentProps<"label">) {
    const { error } = useFormField();

    return (
        <label
            {...props}
            className={`${props.className ?? ""} ${
                error ? "text-destructive" : ""
            }`}
        />
    );
}

function FormControl(props: React.ComponentProps<"div">) {
    const { error } = useFormField();

    return (
        <div aria-invalid={!!error} {...props} />
    );
}

function FormMessage(props: React.ComponentProps<"p">) {
    const { error } = useFormField();
    const message = error?.message?.toString();

    if (!message) return null;

    return (
        <p
            {...props}
            className={`text-sm font-medium text-destructive ${
                props.className ?? ""
            }`}
        >
            {message}
        </p>
    );
}

export {
    Form,
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormMessage,
    useFormField,
};