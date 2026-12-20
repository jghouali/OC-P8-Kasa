"use client"

import { Button, Fieldset, Form, toast } from "@heroui/react";
import { startTransition, useActionState, useRef } from "react";
import { CheckBoxInput, FileInput, GenericInput, NumberInput, TagsInput, TextAreaInput } from "../../components/FormElement";
import { addProperty } from "../../lib/actions/properties";
import { PropertyFieldErrors, KasaError, KasaOk, UploadPurpose, PropertyFormField } from "../../lib/api";
import { getFiles } from "../../lib/files";
import { uploadImage } from "../../lib/actions/uploads";

/** Équipements proposés dans le formulaire. */
const EQUIPMENTS = [
    "Micro-Ondes", "Douche italienne", "Frigo", "WIFI", "Parking", "Sèche Cheveux", "Machine à laver", "Cuisine équipée",
    "Télévision", "Chambre Séparée", "Climatisation", "Frigo Américain", "Clic-clac", "Four", "Rangements", "Lit",
    "Bouilloire", "SDB", "Toilettes sèches", "Cintres", "Baie vitrée", "Hotte", "Baignoire", "Vue Parc",
]

/** Tags proposés dans le formulaire. */
const TAGS = ["Parc", "Night Life", "Culture", "Nature", "Touristique", "Vue sur mer", "Pour les couples", "Famille", "Forêt"]

/**
 * Uploade les fichiers d'un champ : renvoie les URL obtenues, range les échecs dans fieldErrors[field].
 *
 * @param files       fichiers à envoyer
 * @param purpose     usage des images
 * @param field       champ du formulaire, où ranger les erreurs
 * @param fieldErrors regroupe toutes les erreurs en 1 objet
 * @returns les URL des fichiers bien envoyés
 */
async function uploadAll(files: File[], purpose: UploadPurpose, field: PropertyFormField, fieldErrors: PropertyFieldErrors): Promise<string[]> {
    const results = await Promise.all(files.map((file) => uploadImage(file, purpose)))
    const errors = results.flatMap((r, i) => "error" in r ? [`${files[i].name} : ${r.error}`] : [])
    if (errors.length > 0) fieldErrors[field] = errors
    return results.flatMap((r) => "url" in r ? [r.url] : [])
}

/**
 * Indique si au moins un champ a une erreur.
 * @param errors erreurs par champ
 */
const hasErrors = (errors: PropertyFieldErrors) => Object.keys(errors).length > 0

/**
 * Traite l'envoi du formulaire d'ajout de propriété, côté client :
 * 1. lit et nettoie les champs
 * 2. valide en local, avant tout upload
 * 3. envoie toutes les images en parallèle
 * 4. crée la propriété avec la Server Action addProperty
 *
 * @param formData données du formulaire
 * @returns KasaOk si tout a marché, sinon une KasaError (avec fieldErrors si des champs sont en cause)
 */
async function handleSubmit(formData: FormData): Promise<KasaError | KasaOk> {
    // lecture des champs texte (nettoyés)
    const text = (name: string) => formData.get(name)?.toString().trim() ?? ""
    const texts = (name: string) => formData.getAll(name).map((v) => v.toString().trim()).filter(Boolean)

    // champs du formulaire
    const title = text("title")
    const location = text("location")
    const zipcode = text("zipcode")
    const price_per_night = Number(formData.get("price_per_night"))
    const hostFirstname = text("host-firstname")
    const hostLastname = text("host-lastname")
    const customTags = text("custom-tags").split(",").map((t) => t.trim()).filter(Boolean)

    // Récupération des fichiers
    const cover = getFiles(formData, "cover")
    const pictures = getFiles(formData, "pictures")
    const hostPicture = getFiles(formData, "host-picture")

    // Validation locale, avant upload
    const fieldErrors: PropertyFieldErrors = {}
    // Vérifications des fichiers : ajoute les erreurs à fieldErrors si présentes, ou un message d'erreur si le champs est requis et vide
    const checkFiles = (field: PropertyFormField, { files, errors }: ReturnType<typeof getFiles>, requiredMessage?: string): void => {
        if (errors.length > 0) fieldErrors[field] = errors
        else if (requiredMessage && files.length === 0) fieldErrors[field] = requiredMessage
    }

    if (title === "") fieldErrors.title = "Ne doit pas être vide"
    if (!Number.isFinite(price_per_night) || price_per_night <= 0) fieldErrors.price_per_night = "Le prix est obligatoire"

    checkFiles("cover", cover, "L'image de couverture est obligatoire")
    checkFiles("pictures", pictures, "Ajoutez au moins une image du logement")
    checkFiles("host-picture", hostPicture)

    // Hôte : tout vide => utilisateur connecté, sinon prénom et nom obligatoires
    const hasHost = hostFirstname !== "" || hostLastname !== "" || hostPicture.files.length > 0
    if (hasHost && !hostFirstname) fieldErrors["host-firstname"] = "Prénom de l'hôte requis"
    if (hasHost && !hostLastname) fieldErrors["host-lastname"] = "Nom de l'hôte requis"

    if (hasErrors(fieldErrors)) return { error: "Le formulaire contient des erreurs", fieldErrors }

    try {
        // envoi de toutes les images en parallèle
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
            price_per_night,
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

/**
 * Formulaire d'ajout d'une propriété (infos, images, hôte, équipements, tags).
 *
 * @param userFirstname prénom de l'utilisateur connecté, proposé par défaut pour l'hôte
 * @param userLastname  nom de l'utilisateur connecté, proposé par défaut pour l'hôte
 */
export default function AddPropertyForm({ userFirstname, userLastname }: { userFirstname: string, userLastname: string }) {
    const formRef = useRef<HTMLFormElement>(null)

    const [prevState, action, isPending] = useActionState(
        async (_prev: KasaOk | KasaError | null, formData: FormData) => {
            const result = await handleSubmit(formData)

            if ("error" in result) toast.danger(result.error)
            else {
                toast.success("Logement ajouté")
                formRef.current?.reset()
            }
            return result
        },
        null,
    )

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
                <div className="grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-2 gap-4">
                    <Fieldset className="row-span-2 bg-white border border-kasa-gris-light rounded-[10px] p-20">
                        <Fieldset.Legend className="sr-only">Informations sur le logement</Fieldset.Legend>
                        <Fieldset.Group className="flex flex-col gap-4">
                            <GenericInput name="title" label="Titre de la propriété" placeholder="Ex : Appartement cosy au coeur de paris" isRequired minLength={3} />
                            <TextAreaInput label="Description" name="description" placeholder="Décrivez votre propriété en détail..." />
                            <GenericInput name="zipcode" label="Code postal" minLength={3} isRequired />
                            <GenericInput name="location" label="Localisation" minLength={3} isRequired />
                            <NumberInput name="price_per_night" label="Prix à la nuit" minValue={1} isRequired />
                        </Fieldset.Group>
                    </Fieldset>

                    <Fieldset className="bg-white border border-kasa-gris-light rounded-[10px] px-20 py-12">
                        <Fieldset.Legend className="sr-only">Photos du logement</Fieldset.Legend>
                        <Fieldset.Group className="flex flex-col gap-4">
                            <FileInput name="cover" label="Image de couverture" />
                            <FileInput name="pictures" label="Image du logement" multiple />
                        </Fieldset.Group>
                    </Fieldset>

                    <Fieldset className="bg-white border border-kasa-gris-light rounded-[10px] px-20 py-12">
                        <Fieldset.Legend className="sr-only">Hôte du logement</Fieldset.Legend>
                        <Fieldset.Group className="flex flex-col gap-4">
                            <GenericInput name="host-firstname" label="Prénom de l’hôte" placeholder={`Laissez vide pour ${userFirstname}`} minLength={3} />
                            <GenericInput name="host-lastname" label="Nom de l’hôte" placeholder={`Laissez vide pour ${userLastname}`} minLength={3} />

                            <FileInput name="host-picture" label="Photo de profil" />
                        </Fieldset.Group>
                    </Fieldset>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <Fieldset className="bg-white border border-kasa-gris-light rounded-[10px] gap-4 p-20">
                        <Fieldset.Legend className="sr-only">Équipements</Fieldset.Legend>
                        <Fieldset.Group>
                            <CheckBoxInput label="Équipements" name="equipments" checkboxValues={EQUIPMENTS} className="grid grid-cols-2" />
                        </Fieldset.Group>
                    </Fieldset>

                    <Fieldset className="h-fit bg-white border border-kasa-gris-light rounded-[10px] gap-4 p-20">
                        <Fieldset.Legend className="sr-only">Catégories</Fieldset.Legend>
                        <Fieldset.Group>
                            <TagsInput label="Catégories" name="tags" tagsValues={TAGS} className="grid grid-cols-2" />
                            <GenericInput name="custom-tags" label="Ajouter une catégorie personnalisée" placeholder="Séparez par des virgules" minLength={3} />
                        </Fieldset.Group>
                    </Fieldset>
                </div>
            </Form>
        </>
    )
}