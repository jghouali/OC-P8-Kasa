"use client"

import { Button, Fieldset, Form, toast } from "@heroui/react";
import { startTransition, useActionState, useRef } from "react";
import { CheckBoxInput, FileInput, GenericInput, TagsInput, TextAreaInput } from "../components/FormElement";
import { addProperty } from "../lib/actions/properties";
import { PropertyFieldErrors, KasaError, KasaOk, UploadPurpose, PropertyFormField } from "../lib/api";
import { getFiles } from "../lib/files";
import { uploadImage } from "../lib/actions/uploads";

const EQUIPMENTS = [
    "Micro-Ondes", "Douche italienne", "Frigo", "WIFI", "Parking", "Sèche Cheveux", "Machine à laver", "Cuisine équipée",
    "Télévision", "Chambre Séparée", "Climatisation", "Frigo Américain", "Clic-clac", "Four", "Rangements", "Lit",
    "Bouilloire", "SDB", "Toilettes sèches", "Cintres", "Baie vitrée", "Hotte", "Baignoire", "Vue Parc",
]

const TAGS = ["Parc", "Night Life", "Culture", "Nature", "Touristique", "Vue sur mer", "Pour les couples", "Famille", "Forêt"]

/** Uploade les fichiers d'un champ : renvoie les URL obtenues, range les échecs dans fieldErrors[field]. */
async function uploadAll(files: File[], purpose: UploadPurpose, field: PropertyFormField, fieldErrors: PropertyFieldErrors): Promise<string[]> {
    const results = await Promise.all(files.map((file) => uploadImage(file, purpose)))
    const errors = results.flatMap((r, i) => "error" in r ? [`${files[i].name} : ${r.error}`] : [])
    if (errors.length > 0) fieldErrors[field] = errors
    return results.flatMap((r) => "url" in r ? [r.url] : [])
}

const hasErrors = (errors: PropertyFieldErrors) => Object.keys(errors).length > 0

async function handleSubmit(formData: FormData): Promise<KasaError | KasaOk> {
    // les fonctions pour récupérer les chammps textes 
    const text = (name: string) => formData.get(name)?.toString().trim() ?? ""
    const texts = (name: string) => formData.getAll(name)
        .map((v) => v.toString().trim())
        .filter((v) => v !== "")

    // Récupération des champs texte
    const title = text("title")
    const location = text("location")
    const zipcode = text("zipcode")
    const hostFirstname = text("host-firstname")
    const hostLastname = text("host-lastname")
    const customTags = text("custom-tags").split(",").map((t) => t.trim()).filter(Boolean)

    // Récupération des fichiers
    const cover = getFiles(formData, "cover")
    const pictures = getFiles(formData, "pictures")
    const hostPicture = getFiles(formData, "host-picture")

    // Validation locale, avant upload
    const fieldErrors: PropertyFieldErrors = {}
    if (title === "") fieldErrors.title = "Ne doit pas être vide"
    if (cover.errors.length > 0) fieldErrors.cover = cover.errors
    else if (cover.files.length === 0) fieldErrors.cover = "L'image de couverture est obligatoire"
    if (pictures.errors.length > 0) fieldErrors.pictures = pictures.errors
    else if (pictures.files.length === 0) fieldErrors.pictures = "Ajoutez au moins une image du logement"
    if (hostPicture.errors.length > 0) fieldErrors["host-picture"] = hostPicture.errors

    // Hôte : tout vide => utilisateur connecté, sinon prénom et nom obligatoires
    const hasHost = hostFirstname !== "" || hostLastname !== "" || hostPicture.files.length > 0
    if (hasHost && !hostFirstname) fieldErrors["host-firstname"] = "Prénom de l'hôte requis"
    if (hasHost && !hostLastname) fieldErrors["host-lastname"] = "Nom de l'hôte requis"

    if (hasErrors(fieldErrors)) return { error: "Le formulaire contient des erreurs", fieldErrors }

    try {
        // Uploads des images en mitraillette
        const [[coverUrl], pictureUrls, [hostPictureUrl]] = await Promise.all([
            uploadAll(cover.files, "property-cover", "cover", fieldErrors),
            uploadAll(pictures.files, "property-picture", "pictures", fieldErrors),
            uploadAll(hostPicture.files, "other", "host-picture", fieldErrors),
        ])
        if (hasErrors(fieldErrors)) return { error: "Certaines images n'ont pas pu être envoyées", fieldErrors }

        // Appel du server Action
        const added = await addProperty({
            title,
            description: text("description"),
            location: zipcode ? `${location} - ${zipcode}` : location,
            cover: coverUrl,
            pictures: pictureUrls,
            host: hasHost ? { firstname: hostFirstname, lastname: hostLastname, picture: hostPictureUrl } : undefined,
            equipments: texts("equipments"),
            tags: [...new Set([...texts("tags"), ...customTags])],
        })
        return "error" in added ? added : { ok: true }
    } catch (e) {
        return { error: (e as Error).message }   // erreurs réseau
    }
}

export default function AddPropertyForm({ userFirstname, userLastname }: { userFirstname: string, userLastname: string }) {
    const [prevState, action, isPending] = useActionState(
        async (_prev: KasaOk | KasaError | null, formData: FormData) => {
            const result = await handleSubmit(formData)
            console.log("in handleSubmit : result = ", result)

            if ("error" in result) toast.danger(result.error)
            else {
                toast.success("Logement ajouté")
                formRef.current?.reset()
            }
            return result
        },
        null,
    )

    const formRef = useRef<HTMLFormElement>(null)

    return (
        <>
            <div className="flex flex-row w-full justify-between">
                <h1 className="text-[18px] lg:text-[24px] font-medium text-black">Ajouter une propriété</h1>
                <Button type="submit" form="add-property" isDisabled={isPending}>
                    {isPending ? "Ajout en cours..." : "Ajouter"}
                </Button>
            </div>
            <Form
                ref={formRef}
                id="add-property"
                validationErrors={prevState && "fieldErrors" in prevState ? prevState.fieldErrors : undefined}
                onSubmit={(e) => {
                    e.preventDefault()
                    const formData = new FormData(e.currentTarget)
                    startTransition(() => action(formData))
                }}
                className="flex flex-col gap-10"
            >
                <div className="grid grid-cols-1 lg:grid-cols-2 grid-row-4 lg:grid-rows-2 gap-4">
                    <Fieldset className="row-span-2 bg-white border border-kasa-gris-light rounded-[10px] p-20">
                        <Fieldset.Group className="flex flex-col gap-4">
                            <GenericInput type="text" name="title" label="Titre de la propriété" placeholder="Ex : Appartement cosy au coeur de paris" isRequired minLength={3} className="mb-0" />
                            <TextAreaInput label="Description" name="description" placeholder="Décrivez votre propriété en détail..." className="mb-0" />
                            <GenericInput type="text" name="zipcode" label="Code postal" minLength={3} className="mb-0" />
                            <GenericInput type="text" name="location" label="Localisation" minLength={3} className="mb-0" />
                        </Fieldset.Group>
                    </Fieldset>
                    <Fieldset className="row-span-1 bg-white border border-kasa-gris-light rounded-[10px] px-20 py-12">
                        <Fieldset.Group className="flex flex-col gap-4">
                            <FileInput name="cover" label="Image de couverture" />
                            <FileInput name="pictures" label="Image du logement" multiple />
                        </Fieldset.Group>
                    </Fieldset>
                    <Fieldset className="row-span-1 bg-white border border-kasa-gris-light rounded-[10px] px-20 py-12">
                        <Fieldset.Group className="flex flex-col gap-4">
                            <GenericInput name="host-firstname" type="text" label="Prénom de l’hôte" placeholder={`Laissez vide pour ${userFirstname}`} minLength={3} className="mb-0" />
                            <GenericInput name="host-lastname" type="text" label="Nom de l’hôte" placeholder={`Laissez vide pour ${userLastname}`} minLength={3} className="mb-0" />

                            <FileInput name="host-picture" label="Photo de profil" />
                        </Fieldset.Group>
                    </Fieldset>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 grid-row-2 lg:grid-rows-1 gap-4">
                    <Fieldset className="row-span-1 bg-white border border-kasa-gris-light rounded-[10px] gap-4 p-20">
                        <Fieldset.Group>
                            <CheckBoxInput label="Équipements" name="equipments" checkboxValues={EQUIPMENTS} className="grid grid-cols-2" />
                        </Fieldset.Group>
                    </Fieldset>
                    <Fieldset className="h-fit row-span-1 bg-white border border-kasa-gris-light rounded-[10px] gap-4 p-20">
                        <Fieldset.Group>
                            <TagsInput label="Catégories" name="tags" tagsValues={TAGS} className="grid grid-cols-2" />
                            <GenericInput type="text" name="custom-tags" label="Ajouter une catégorie personnalisée" placeholder="Séparez par des virgules" minLength={3} />
                        </Fieldset.Group>
                    </Fieldset>
                </div>
            </Form>
        </>
    )
}