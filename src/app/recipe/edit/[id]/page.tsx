'use client'
import { useParams, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import Parse from "@/lib/parseConfig"
import { ToastContainer, toast } from 'react-toastify';
import Link from 'next/link';
import { useAuth } from '@/app/AuthContext';
import { Field, Fieldset, Input, Label, Legend, Button, Textarea, Description } from '@headlessui/react'
import Image from 'next/image';
import DnDList from "@/app/Components/DnDList";

export default function EditRecipe({ recipeOwner }: { recipeOwner: any }) {
    const { id } = useParams()
    const { user, setUser } = useAuth();
    const router = useRouter();

    const [recipeTitle, setRecipeTitle] = useState('');
    const [recipeDescription, setRecipeDescription] = useState('');
    const [recipeIngredients, setRecipeIngredients] = useState(['']);
    const [recipeInstructions, setRecipeInstructions] = useState(['']);
    const [recipeImage, setRecipeImage] = useState<File | null>(null);
    const [recipeYields, setRecipeYields] = useState('');
    const [recipePrepTime, setRecipePrepTime] = useState('');
    const [recipeCookTime, setRecipeCookTime] = useState('');
    const [recipeNotes, setRecipeNotes] = useState(['']);
    const [preview, setPreview] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [recipeObject, setRecipeObject] = useState<Parse.Object | null>(null);

    useEffect(() => {
        async function loadRecipeDetails() {
            const user = await Parse.User.currentAsync();
            if (user) {
                setUser(user);
                const parseQuery: Parse.Query = new Parse.Query('Recipes');
                parseQuery.equalTo('author', user);
                parseQuery.include('author');
                try {
                    const recipe: Parse.Object | undefined = await parseQuery.get(id as string);
                    if (recipe) {
                        setRecipeObject(recipe);
                        setRecipeTitle(recipe.get('title') || '');
                        setRecipeDescription(recipe.get('description') || '');
                        setRecipeIngredients(recipe.get('ingredients') || ['']);
                        setRecipeInstructions(recipe.get('steps') || ['']);
                        setRecipeYields(recipe.get('yields') || '');
                        setRecipePrepTime(recipe.get('prepTime') || '');
                        setRecipeCookTime(recipe.get('cookTime') || '');
                        setRecipeNotes(recipe.get('notes') || ['']);
                        if (recipe.get("image")) {
                            setPreview(recipe.get("image").url());
                        }
                    } else {
                        toast.error('Recipe not found');
                    }
                } catch (error: any) {
                    alert(`Error! ${error.message}`);
                } finally {
                    setLoading(false);
                }
            }
        }
        loadRecipeDetails();
    }, [id, user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!recipeObject) return;

        setSaving(true);
        try {
            recipeObject.set("title", recipeTitle);
            recipeObject.set("description", recipeDescription);
            recipeObject.set("ingredients", recipeIngredients.filter(i => i.trim() !== ""));
            recipeObject.set("steps", recipeInstructions.filter(s => s.trim() !== ""));
            recipeObject.set("notes", recipeNotes.filter(n => n.trim() !== ""));
            recipeObject.set("yields", recipeYields);
            recipeObject.set("prepTime", recipePrepTime);
            recipeObject.set("cookTime", recipeCookTime);

            if (recipeImage) {
                recipeObject.set("image", new Parse.File(recipeImage.name, recipeImage));
            }

            await toast.promise(recipeObject.save(), {
                pending: 'Saving changes...',
                success: 'Recipe updated!',
                error: 'Error saving recipe!'
            });

            router.push('/');
        } catch (err: any) {
            toast.error(`Error! ${err.message}`);
        } finally {
            setSaving(false);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setRecipeImage(file);
        if (file) setPreview(URL.createObjectURL(file));
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="w-12 h-12 border-4 border-chocolate border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <form className="max-w-5xl mx-auto p-4" onSubmit={handleSubmit}>
            <Fieldset className="space-y-6 rounded-xl bg-black/5 p-6 sm:p-10">
                <Legend className="text-2xl font-bold">Edit Recipe</Legend>

                {/* Image */}
                <Field>
                    <Label className="block font-semibold mb-2">Recipe Image</Label>
                    {preview && (
                        <div className="mb-6 flex justify-center">
                            <Image
                                src={preview}
                                alt="Preview"
                                width={400}
                                height={256}
                                className="max-h-64 w-auto rounded-lg border border-gray-300 object-contain"
                            />
                        </div>
                    )}
                    <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="input w-full border border-gray-300 p-2 rounded-lg bg-white text-black text-md file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 focus:outline-none"
                    />
                </Field>

                {/* Title */}
                <Field>
                    <Label className="block font-semibold mb-2">Recipe Title</Label>
                    <Input
                        required
                        className="input block w-full rounded-lg border border-gray-300 bg-white p-2 text-md text-black"
                        value={recipeTitle}
                        onChange={e => setRecipeTitle(e.target.value)}
                        placeholder='Title'
                    />
                </Field>

                {/* Description */}
                <Field>
                    <Label className="block font-semibold">Recipe Description</Label>
                    <Textarea
                        rows={4}
                        required
                        className="input block w-full rounded-lg border border-gray-300 bg-white p-2 text-md text-black"
                        value={recipeDescription}
                        onChange={e => setRecipeDescription(e.target.value)}
                        placeholder='Description'
                    />
                </Field>

                {/* Ingredients */}
                <Field>
                    <Label className="block font-semibold">Ingredients</Label>
                    <DnDList
                        items={recipeIngredients}
                        setItems={setRecipeIngredients}
                        type="input"
                        placeholder="Ingredient"
                    />
                </Field>

                {/* Steps */}
                <Field>
                    <Label className="block font-semibold mb-2">Steps</Label>
                    <DnDList
                        items={recipeInstructions}
                        setItems={setRecipeInstructions}
                        type="textarea"
                        placeholder="Step"
                    />
                </Field>

                <hr style={{ borderTop: '2px solid #ccc', margin: '20px 0' }} />

                <Field>
                    <Label className="block font-semibold">Yields</Label>
                    <Description className="text-sm/6 text-gray-500 mb-2">Optional</Description>
                    <Input
                        
                        className=
                        'input block w-full rounded-lg border border-gray-300 bg-white p-2 text-md text-black'


                        value={recipeYields}
                        onChange={e => setRecipeYields(e.target.value)}
                        placeholder='Yields (e.g., 4 servings, 2 loaves, etc.)'
                    />
                </Field>
                <Field>
                    <Label className="block font-semibold">Prep Time</Label>
                    <Description className="text-sm/6 text-gray-500 mb-2">Optional</Description>
                    <Input
                        
                        className=
                        'input block w-full rounded-lg border border-gray-300 bg-white p-2 text-md text-black'


                        value={recipePrepTime}
                        onChange={e => setRecipePrepTime(e.target.value)}
                        placeholder='Prep Time (e.g., 30 minutes, 1 hour, etc.)'
                    />
                </Field>
                <Field>
                    <Label className="block font-semibold">Cook Time</Label>
                    <Description className="text-sm/6 text-gray-500 mb-2">Optional</Description>
                    <Input
                        
                        className=
                        'input block w-full rounded-lg border border-gray-300 bg-white p-2 text-md text-black'


                        value={recipeCookTime}
                        onChange={e => setRecipeCookTime(e.target.value)}
                        placeholder='Cook Time (e.g., 45 minutes, 2 hours, etc.)'
                    />
                </Field>

                {/* Notes */}
                <Field>
                    <Label className="block font-semibold">Notes</Label>
                    <DnDList
                        items={recipeNotes}
                        setItems={setRecipeNotes}
                        type="input"
                        placeholder="Note"
                    />
                </Field>

                {/* Submit */}
                <Button
                    type="submit"
                    className="bg-columbia_blue text-gray-800 px-4 py-2 rounded hover:bg-bg-mint hover:text-gray-600 transition-colors duration-300"
                    disabled={saving}
                >
                    {saving ? "Saving..." : "Update Recipe"}
                </Button>
            </Fieldset>
        </form>
    );
}
