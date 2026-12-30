"use client"

import { Button, Checkbox, CheckboxGroup, FieldError, Input, Label, NumberFieldInput, TextArea, TextField, type CheckboxGroupProps, type CheckboxProps, type NumberFieldProps, type TextFieldProps } from "@heroui/react";
import Link from "next/link";
import { useContext, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { FormValidationContext, NumberField } from "react-aria-components";
import Icon from "@components/Icon";
import { ACCEPTED_TYPES } from "@lib/files";

/**
 * Champ texte générique (TextField HeroUI) avec label et message d'erreur.
 *
 * @param props             autres props de TextField (type, name, isRequired, minLength, validate...) ; type vaut "text" par défaut
 * @param props.label       texte du label affiché au-dessus du champ
 * @param props.placeholder texte indicatif affiché quand le champ est vide
 * @example
 * <GenericInput name="title" label="Titre" isRequired minLength={3} />
 */
export function GenericInput({ label, placeholder, ...props }: { label: string, placeholder?: string } & TextFieldProps) {
    return (
        <TextField {...props}>
            <Label>{label}</Label>
            <Input placeholder={placeholder} className="text-[12px] font-normal text-kasa-gris-dark" />
            <FieldError />
        </TextField>
    )
}

/**
 * Champ numérique affiché en euros, sans décimales (NumberField react-aria).
 * La valeur affichée est formatée ("120 €"), mais le formulaire envoie
 * la valeur brute ("120") via un input caché qui porte le `name`.
 *
 * @param props       autres props de NumberField (name, minValue, maxValue, isRequired...)
 * @param props.label texte du label affiché au-dessus du champ
 * @example
 * <NumberInput name="price_per_night" label="Prix à la nuit" minValue={1} isRequired />
 */
export function NumberInput({ label, ...props }: { label: string } & NumberFieldProps) {
    return (
        <NumberField formatOptions={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }} {...props} >
            <Label>{label}</Label>
            <NumberFieldInput className="h-10 w-full bg-white border border-kasa-gris-light rounded-[4px] text-[12px] font-normal text-kasa-gris-dark" />
            <FieldError />
        </NumberField>
    )
}

/**
 * Sélecteur de fichiers image avec liste des fichiers choisis et suppression un par un.
 * - garde l'input natif en phase avec la liste affichée (via DataTransfer), pour que le FormData soit juste
 * - vide la liste quand le formulaire parent est réinitialisé
 * - affiche les erreurs serveur lues dans FormValidationContext[name]
 *
 * @param props            props du composant
 * @param props.label      texte du label
 * @param props.name       nom du champ dans le FormData, sert aussi de clé pour les erreurs serveur
 * @param props.multiple   autorise plusieurs fichiers (ajoutés à la liste au lieu de la remplacer)
 * @param props.isRequired affiche le champ comme obligatoire (la vérification se fait à l'envoi)
 * @example
 * <FileInput name="pictures" label="Photos" multiple />
 */
export function FileInput({ label, name, multiple = false, isRequired = false }: { label: string, name: string, multiple?: boolean, isRequired?: boolean }) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [files, setFiles] = useState<File[]>([])
    const inputId = useId()

    const serverError = useContext(FormValidationContext)[name]
    const errors = [serverError ?? []].flat()
    const errorId = `${name}-error`

    // Met à jour la liste affichée et les fichiers de l'input natif (ceux envoyés dans le FormData)
    function updateFiles(next: File[]) {
        const dt = new DataTransfer()
        next.forEach((f) => dt.items.add(f))
        if (inputRef.current) inputRef.current.files = dt.files
        setFiles(next)
    }

    // Ajoute les fichiers choisis à la liste (multiple) ou la remplace
    function addFiles(list: FileList | null) {
        updateFiles(multiple ? [...files, ...list ?? []] : [...list ?? []])
    }

    // Vide la liste quand le formulaire parent est réinitialisé (formRef.current.reset())
    useEffect(() => {
        const form = inputRef.current?.form
        if (!form) return
        const onReset = () => setFiles([])
        form.addEventListener("reset", onReset)
        return () => form.removeEventListener("reset", onReset)
    }, [])

    // Ouvre le sélecteur de fichiers du champ (boutons "+" et "+Ajouter une image")
    const openPicker = () => inputRef.current?.click()

    return (
        <div className="flex flex-col gap-2">
            <Label htmlFor={inputId} isRequired={isRequired}>{label}</Label>
            <div className="flex flex-row w-full gap-2">
                <Input ref={inputRef} id={inputId} type="file" name={name}
                    accept={ACCEPTED_TYPES.join(",")}
                    aria-invalid={errors.length > 0 || undefined}
                    aria-describedby={errors.length > 0 ? errorId : undefined}
                    onChange={(e) => addFiles(e.currentTarget.files)}
                    multiple={multiple}
                    className="peer sr-only"
                />
                {/* Faux champ affiché à la place : le texte natif du navigateur ne se personnalise pas */}
                <span aria-hidden onClick={openPicker}
                    className="flex items-center w-full h-10 px-3 border border-kasa-gris-light rounded-[4px] bg-white text-[12px] text-kasa-gris-dark cursor-pointer truncate peer-focus-visible:outline-2 peer-focus-visible:outline-kasa-main-red">
                    {files.length === 0 ? "Choisissez un fichier" : files.map((f) => f.name).join(", ")}
                </span>
                <Button className="size-9.25 px-4" isIconOnly excludeFromTabOrder aria-label={`${label} : ajouter une image`} onPress={openPicker}><Icon name="plus" /></Button>
            </div>
            {multiple && <Button variant="ghost" onPress={openPicker} className="text-[14px] text-kasa-main-red font-normal hover:bg-transparent">+Ajouter une image</Button>}

            {files.length > 0 && <ul className="flex flex-col">
                {files.map((file, i) =>
                    <li key={`${file.name}-${i}`} className="flex flex-row justify-between">
                        <span className="text-[12px] text-kasa-gris-dark font-normal">{file.name} <span className="font-medium">{(file.size / 1024 / 1024).toFixed(1)} Mo</span></span>
                        <button type="button" onClick={() => updateFiles(files.filter((f) => f !== file))} aria-label={`Retirer ${file.name}`} className="cursor-pointer"><Icon name="delete" /></button>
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

/**
 * Case « J'accepte les CGU », obligatoire : la validation échoue tant qu'elle n'est pas cochée.
 *
 * @param props props de Checkbox (name, isRequired...)
 */
export function CGUInput(props: CheckboxProps) {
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

/**
 * Zone de texte sur plusieurs lignes (5 lignes) avec label et message d'erreur.
 *
 * @param props             autres props de TextField (name, isRequired, maxLength...)
 * @param props.label       texte du label
 * @param props.placeholder texte indicatif
 */
export function TextAreaInput({ label, placeholder, ...props }: { label: string, placeholder?: string } & TextFieldProps) {
    return (
        <TextField {...props}>
            <Label>{label}</Label>
            <TextArea rows={5} placeholder={placeholder} className="text-[12px] font-normal text-kasa-gris-dark" />
            <FieldError />
        </TextField>
    )
}

/**
 * Groupe de cases à cocher, une par valeur. Chaque case cochée ajoute une entrée
 * `name=valeur` au FormData (à lire avec formData.getAll(name)).
 *
 * @param props                autres props de CheckboxGroup (name, defaultValue...)
 * @param props.label          titre du groupe
 * @param props.checkboxValues valeurs proposées, qui servent aussi de libellés
 * @example
 * <CheckBoxInput name="equipments" label="Équipements" checkboxValues={EQUIPMENTS} />
 */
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

/**
 * Groupe de tags sélectionnables (cases à cocher affichées en pastilles),
 * avec un champ pour ajouter des tags personnalisés.
 *
 * - Les tags cochés sont envoyés avec le formulaire sous le `name` du groupe (ex. "tags").
 * - Les tags personnalisés se saisissent séparés par des virgules.
 * - Chaque tag fait 3 à 15 caractères : lettres (accents compris), chiffres,
 *   espace, apostrophe ou tiret, et commence par une lettre ou un chiffre.
 * - Un tag ajouté est coché automatiquement ; un tag déjà présent n'est pas dupliqué.
 * - Le groupe est contrôlé en interne : `value` et `onChange` passés en props sont ignorés,
 *   seul `defaultValue` sert à l'état initial.
 *
 * @param props            autres props de CheckboxGroup (name, defaultValue, isRequired...)
 * @param props.label      titre du groupe
 * @param props.tagsValues tags proposés au départ, qui servent aussi de libellés
 * @example
 * <TagsInput label="Catégories" name="tags" tagsValues={TAGS} />
 */
export function TagsInput({ label, tagsValues, ...props }: { label: string, tagsValues: string[] } & CheckboxGroupProps) {
    const [customTagsString, setCustomTagsString] = useState("")
    const [tags, setTags] = useState(tagsValues)
    const [tagError, setTagError] = useState("")
    const [selectedTags, setSelectedTags] = useState<string[]>(props.defaultValue ?? [])

    /**
     * Ajoute les tags quand on appuie sur Entrée dans le champ, sans envoyer
     * le formulaire.
     */
    function onKeyEnterDown(e: KeyboardEvent<HTMLInputElement>) {
        if (e.key !== "Enter") return
        e.preventDefault()
        onAddTags()
    }

    /**
     * Valide le texte saisi, le découpe sur les virgules, puis ajoute les tags
     * à la liste et aux tags cochés, sans doublons. Vide le champ si l'ajout
     * réussit ; sinon, affiche l'erreur sous le champ.
     */
    function onAddTags() {
        if (customTagsString === "") return

        const tagsTmp = (customTagsString).trim()
        const regex = /^[\p{L}\p{N}][\p{L}\p{N}' -]{2,14}(,\s*[\p{L}\p{N}][\p{L}\p{N}' -]{2,14})*$/u
        if (!regex.test(tagsTmp)) {
            setTagError("15 caractères max par tag, séparés par des virgules")
            return
        }

        const tagsOk = tagsTmp.split(",").map((t) => t.trim())
        setTags((cur) => [...new Set([...cur, ...tagsOk])])
        setSelectedTags((cur) => [...new Set([...cur, ...tagsOk])])
        setCustomTagsString("")
    }

    return (
        <CheckboxGroup {...props} value={selectedTags} onChange={setSelectedTags} className="flex-row flex-wrap gap-1">
            <Label className="w-full mb-3">{label}</Label>
            {
                tags.map((value) =>
                    <Checkbox key={value} value={value} className="group mt-0">
                        <Checkbox.Content className="h-8 px-4 bg-kasa-gris-light cursor-pointer justify-center rounded-[5px] group-data-[selected=true]:bg-kasa-main-red data-focus-visible:outline-solid data-focus-visible:outline-2 data-focus-visible:outline-kasa-main-red data-focus-visible:outline-offset-2">
                            <Label className="text-[12px] leading-[1.43] font-normal text-kasa-gris-dark group-data-[selected=true]:text-white">{value}</Label>
                        </Checkbox.Content>
                    </Checkbox>)
            }

            <TextField value={customTagsString} onChange={(value) => { setCustomTagsString(value); setTagError("") }} className="flex w-full pt-4" isInvalid={tagError !== ""}>
                <Label>Ajouter une catégorie personnalisée</Label>

                <div className="flex flex-row w-full gap-2">
                    <Input placeholder="Séparez par des virgules" className="w-full text-[12px] font-normal text-kasa-gris-dark" onKeyDown={onKeyEnterDown} />
                    <Button className="size-9.25 px-4" isIconOnly aria-label="Ajouter une catégorie personnalisée" onPress={onAddTags}><Icon name="plus" /></Button>
                </div>
                <FieldError>{tagError}</FieldError>
                <Button variant="ghost" className="text-[14px] text-kasa-main-red font-normal hover:bg-transparent" onPress={onAddTags}>+Ajouter un tag</Button>
            </TextField>

        </CheckboxGroup>
    )
}