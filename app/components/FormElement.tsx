"use client"

import { Button, Checkbox, CheckboxGroup, CheckboxGroupProps, CheckboxProps, FieldError, Input, Label, TextArea, TextField, TextFieldProps } from "@heroui/react";
import Link from "next/link";
import { HTMLInputTypeAttribute, InputHTMLAttributes, RefObject, useContext, useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { FileTrigger } from 'react-aria-components/FileTrigger';
import { FormValidationContext } from 'react-aria-components';

export function GenericInput({ type, label, placeholder, ...props }: { type: HTMLInputTypeAttribute, label: string, placeholder?: string } & TextFieldProps) {
    return (
        <TextField {...props}>
            <Label>{label}</Label>
            <Input type={type} placeholder={placeholder} className="text-[12px] font-normal text-kasa-gris-dark" />
            <FieldError />
        </TextField>
    )
}

export function FileInput({ label, name, ...props }: { label: string, name: string } & InputHTMLAttributes<HTMLInputElement>) {
    const inputRef: RefObject<HTMLInputElement | null> = useRef(null)
    const [files, setFiles] = useState<File[]>([])

    const serverError = useContext(FormValidationContext)[name]
    const errors = serverError === undefined ? [] : Array.isArray(serverError) ? serverError : [serverError]
    const errorId = `${name}-error`

    console.log("files are : ", files)

    function syncInput(list: File[]) {
        const dt = new DataTransfer()
        list.forEach((f) => dt.items.add(f))
        if (inputRef.current) inputRef.current.files = dt.files
    }

    function addFiles(fileList: FileList | null) {
        if (!fileList) return
        const next = props.multiple ? [...files, ...fileList] : [...fileList]
        setFiles(next)
        syncInput(next)
    }

    function removeFiles(file: File) {
        const next = files.filter((f) => f !== file)
        setFiles(next)
        syncInput(next)
    }

    // Vide la liste quand le formulaire parent est réinitialisé (formRef.current.reset())
    useEffect(() => {
        const form = inputRef.current?.form
        if (!form) return
        const onReset = () => setFiles([])
        form.addEventListener("reset", onReset)
        return () => form.removeEventListener("reset", onReset)
    }, [])

    return (
        <div className="flex flex-col gap-2">
            <Label>{label}</Label>
            <FileTrigger acceptedFileTypes={["image/*"]} onSelect={addFiles}>
                <div className="flex flex-row w-full gap-2">
                    <Input ref={inputRef} type="file" name={name}
                        aria-invalid={errors.length > 0 || undefined}
                        aria-describedby={errors.length > 0 ? errorId : undefined}
                        onChange={(e) => addFiles(e.currentTarget.files)}
                        multiple={props.multiple}
                        className="flex w-full border border-kasa-gris-light rounded-[4px] bg-white"
                    />
                    <Button><Icon name="plus" /></Button>
                </div>
                <Button variant="ghost" className="text-[14px] text-kasa-main-red font-normal hover:bg-transparent">+Ajouter une image</Button>
            </FileTrigger>
            {files.length > 0 && <ul className="flex flex-col">
                {files.map((file, i) =>
                    <li key={`${file}-${i}`} className="flex flex-row justify-between">
                        <span className="text-[12px] text-kasa-gris-dark font-normal">{file.name}<span className="text-[12px] text-kasa-gris-dark font-medium">{(file.size / 1024 / 1024).toFixed(1)} Mo</span></span><button type="button" onClick={() => removeFiles(file)} className="cursor-pointer"><Icon name="delete"></Icon></button>
                    </li>
                )}
            </ul>}
            {errors.length > 0 && (
                <div id={errorId} role="alert">
                    {errors.map((e, i) => <p key={i} className="text-[12px] text-red-600">{e}</p>)}
                </div>
            )}
        </div>
    )
}

export function CGUInput({ ...props }: CheckboxProps) {
    return (
        <Checkbox
            {...props}
            validate={(isChecked) => isChecked ? null : "Vous devez accepter les conditions générales d'utilisation"}
        >
            <Checkbox.Content className="flex flex-row items-center gap-2 px-2.5 py-1">
                <Checkbox.Control className="rounded-[2px] border border-kasa-gris-dark shadow-none size-3">
                    <Checkbox.Indicator />
                </Checkbox.Control>
                <Label className="text-kasa-gris-dark text-xs">
                    J’accepte les <Link href="/cgu" className="underline">conditions générales d’utilisation</Link>
                </Label>
            </Checkbox.Content>
            <FieldError />
        </Checkbox>
    )
}

export function TextAreaInput({ label, placeholder, ...props }: { label: string, placeholder?: string } & TextFieldProps) {
    return (
        <TextField {...props}>
            <Label>{label}</Label>
            <TextArea rows={5} placeholder={placeholder} className="text-[12px] font-normal text-kasa-gris-dark" />
            <FieldError />
        </TextField>
    )
}

export function CheckBoxInput({ label, checkboxValues, ...props }: { label: string, checkboxValues: string[] } & CheckboxGroupProps) {
    return (
        <CheckboxGroup {...props}>
            <Label className="col-span-2">{label}</Label>
            {
                checkboxValues.map((value) =>
                    <Checkbox key={value} value={value} className="group">
                        <Checkbox.Content>
                            <Checkbox.Control className="rounded-[2px] shadow-none border-0 bg-transparent before:hidden">
                                <Checkbox.Indicator className="rounded-[2px] border border-kasa-gris-dark group-data-[selected=true]:bg-black">
                                    &nbsp;
                                </Checkbox.Indicator>
                            </Checkbox.Control>
                            <Label className="text-[12px] font-normal text-kasa-gris-dark">{value}</Label>
                        </Checkbox.Content>
                    </Checkbox>)
            }
        </CheckboxGroup>
    )
}

export function TagsInput({ label, tagsValues, ...props }: { label: string, tagsValues: string[] } & CheckboxGroupProps) {
    return (
        <CheckboxGroup {...props}>
            <Label className="col-span-2">{label}</Label>
            {
                tagsValues.map((value, i) =>
                    <Checkbox key={`${value}-${i}`} value={value} className="group">
                        <Checkbox.Content className="bg-kasa-gris-light cursor-pointer justify-center h-8 rounded-[5px] border border-kasa-gris-light px-4 py-2 group-data-[selected=true]:bg-kasa-main-red group-data-[selected=true]:text-white group-data-[selected=true]:border-kasa-main-red group-data-[focus-visible=true]:outline-2 group-data-[focus-visible=true]:outline-kasa-main-red">
                            <Label className="text-[12px] font-normal text-kasa-gris-dark group-data-[selected=true]:text-white">{value}</Label>
                        </Checkbox.Content>
                    </Checkbox>)
            }
        </CheckboxGroup>
    )
}