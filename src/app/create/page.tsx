'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from "next/image";
import Parse from "@/lib/parseConfig";
import { Field, Fieldset, Input, Label, Legend, Description, Button, Textarea } from '@headlessui/react'
import { ToastContainer, toast } from 'react-toastify';
import { XMarkIcon, MinusCircleIcon } from '@heroicons/react/24/outline';
import DnDList from "@/app/Components/DnDList";

export default function CreateRecipe() {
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
    const [creating, setCreating] = useState(false);
    const [currentUser, setCurrentUser] = useState<Parse.User | null>(null);
    const router = useRouter();

    useEffect(() => {
        async function fetchUser() {
            const user = await Parse.User.currentAsync();
            if (user) setCurrentUser(user);
        }
        fetchUser();
    }, []);
    const handleSubmit = async (e: React.FormEvent) => {
        const cleanedIngredients = recipeIngredients.filter(i => i.trim() !== '');
        const cleanedSteps = recipeInstructions.filter(s => s.trim() !== '');
        const cleanedNotes = recipeNotes.filter(n => n.trim() !== '');

        e.preventDefault();

        // Validate required fields
        if (!recipeTitle.trim()) {
            toast.error('Recipe title is required');
            return;
        }
        if (!recipeDescription.trim()) {
            toast.error('Recipe description is required');
            return;
        }

        if (!recipeImage) {
            toast.error('Recipe image is required');
            return;
        }

        if (cleanedIngredients.length === 0) {
            toast.error('All ingredients must be filled out');
            return;
        }

        if (cleanedSteps.length === 0) {
            toast.error('All steps must be filled out');
            return;
        }

        setCreating(true);
        let newRecipe: Parse.Object = new Parse.Object('Recipes');
        newRecipe.set('title', recipeTitle);
        newRecipe.set('description', recipeDescription);
        newRecipe.set('ingredients', cleanedIngredients);
        newRecipe.set('steps', cleanedSteps);
        newRecipe.set('yields', recipeYields);
        newRecipe.set('prepTime', recipePrepTime);
        newRecipe.set('cookTime', recipeCookTime);
        if (cleanedNotes.length > 0) {
            newRecipe.set("notes", cleanedNotes);
        }
        newRecipe.set('image', new Parse.File(recipeImage.name, recipeImage));
        newRecipe.set('author', currentUser);
        // After setting the to-do values, save it on the server
        try {
            await toast.promise(newRecipe.save(),
                {
                    pending: 'Saving recipe...',
                    success: 'Recipe saved!',
                    error: 'Error saving recipe!'
                });


            setRecipeTitle('');
            setRecipeDescription('');
            setRecipeImage(null);
            setPreview(null);
            setRecipeIngredients(['']);
            setRecipeInstructions(['']);
            setRecipeYields('');
            setRecipePrepTime('');
            setRecipeCookTime('');
            setRecipeNotes(['']);
            router.push('/');

        } catch (error: any) {

            toast.error(`Error! ${error.message}`);
            console.error("Error saving recipe:", error);

        } finally {
            setCreating(false);
        }

    };
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setRecipeImage(file);

        if (file) {
            setPreview(URL.createObjectURL(file));
        } else {
            setPreview(null);
        }
    };

    const handleChange = (index: number, value: string, setter: any) => {
        setter((prev: string[]) => {
            const updated = [...prev];
            updated[index] = value;
            return updated;
        });
    };

    const handleAddField = (setter: any) => {
        setter((prev: string[]) => [...prev, '']);
    };

    const handleRemoveField = (index: number, setter: any) => {
        setter((prev: string[]) => prev.filter((_, i) => i !== index));
    };

    return (
        <form className="max-w-5xl mx-auto p-4" onSubmit={handleSubmit}>
            <Fieldset className="space-y-6 rounded-xl bg-black/5 p-6 sm:p-10">
                <Legend className="text-2xl font-bold">Add a Recipe</Legend>
                <Field>
                    <Label className="block font-semibold mb-2">Recipe Image</Label>

                    {preview && (
                        <div className="mb-6 flex justify-center">
                            <div className="relative">
                                {/* Overlay label */}
                                <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-md z-10">
                                    Preview
                                </span>

                                {/* Centered Image */}
                                <Image
                                    src={preview}
                                    alt="Preview"
                                    width={400}
                                    height={256}
                                    className="max-h-64 w-auto rounded-lg border border-gray-300 object-contain"
                                />
                            </div>
                        </div>
                    )}

                    <Input
                        type="file"
                        accept="image/*"
                        required
                        onChange={handleImageChange}
                        className="input w-full border border-gray-300 p-2 rounded-lg bg-white text-black text-md file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 focus:outline-none"
                    />
                </Field>
                <Field>
                    <Label className="block font-semibold mb-2">Recipe Title</Label>
                    <Input
                        required
                        className=
                        'input block w-full rounded-lg border border-gray-300 bg-white p-2 text-md text-black'


                        value={recipeTitle}
                        onChange={e => setRecipeTitle(e.target.value)}
                        placeholder='Title'
                    />
                </Field>

                <Field>
                    <Label className="block font-semibold">Recipe Description</Label>
                    <Description className="text-sm/6 text-gray-500 mb-2">Give a short description about your recipe to entice readers.</Description>
                    <Textarea
                        rows={4}
                        required
                        className=
                        'input block w-full rounded-lg border border-gray-300 bg-white p-2 text-md text-black'


                        value={recipeDescription}
                        onChange={e => setRecipeDescription(e.target.value)}
                        placeholder='Description'
                    />
                </Field>
                {/* Ingredients */}
                <Field>
                    <Label className="block font-semibold">Ingredients</Label>
                    <Description className="text-sm/6 text-gray-500 mb-2">Remember to also enter the unit of measurement and quantity for each recipe</Description>
                    {/* {recipeIngredients.map((ingredient, index) => (
                        <div key={index} className="flex space-x-2 mb-2">
                            <Input
                                type="text"
                                value={ingredient}
                                onChange={(e) => handleChange(index, e.target.value, setRecipeIngredients)}
                                className="input flex-1 border border-gray-300 p-2 rounded-lg bg-white text-black text-sm"
                                placeholder={`Ingredient ${index + 1}`}
                            />
                            <Button
                                type="button"
                                onClick={() => handleRemoveField(index, setRecipeIngredients)}
                                //   className="bg-red-400 text-white px-2 rounded-full hover:bg-red-600"
                                className="text-red-500 hover:text-gray-600"
                                disabled={recipeIngredients.length === 1}
                            >
                                <MinusCircleIcon className="h-6 w-6" />
                            </Button>
                        </div>
                    ))}
                    <Button
                        type="button"
                        onClick={() => handleAddField(setRecipeIngredients)}
                        className="text-blue-600 hover:underline"
                    >
                        + Add Ingredient
                    </Button> */}
                    <DnDList
                        items={recipeIngredients}
                        setItems={setRecipeIngredients}
                        type="input"
                        placeholder="Ingredient"
                    />
                </Field>

                {/* Repeat the same pattern for Steps */}
                <Field>
                    <Label className="block font-semibold mb-2">Steps</Label>
                    {/* {recipeInstructions.map((step, index) => (
                        <div key={index} className="flex space-x-2 mb-2">
                            <Textarea
                                rows={1}
                                value={step}
                                onChange={(e) => handleChange(index, e.target.value, setRecipeInstructions)}
                                className="input flex-1 border border-gray-300 p-2 rounded-lg bg-white text-black text-sm"
                                placeholder={`Step ${index + 1}`}
                            />
                            <button
                                type="button"
                                onClick={() => handleRemoveField(index, setRecipeInstructions)}
                                className="text-red-500 hover:text-gray-600"
                                disabled={recipeInstructions.length === 1}
                            >
                                <MinusCircleIcon className="h-6 w-6" />
                            </button>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() => handleAddField(setRecipeInstructions)}
                        className="text-blue-600 hover:underline"
                    >
                        + Add Step
                    </button> */}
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

                {/* Repeat the same pattern for Notes */}
                <Field>
                    <Label className="block font-semibold">Notes</Label>
                    <Description className="text-sm/6 text-gray-500 mb-2">Optional</Description>
                    {/* {recipeNotes.map((note, index) => (
                        <div key={index} className="flex space-x-2 mb-2">
                            <Input
                                type="text"
                                value={note}
                                onChange={(e) => handleChange(index, e.target.value, setRecipeNotes)}
                                className="input flex-1 border border-gray-300 p-2 rounded-lg bg-white text-black text-sm"
                                placeholder={`Note ${index + 1}`}
                            />
                            <button
                                type="button"
                                onClick={() => handleRemoveField(index, setRecipeNotes)}
                                className="text-red-500 hover:text-gray-600"
                                disabled={recipeNotes.length === 1}
                            >
                                <MinusCircleIcon className="h-6 w-6" />
                            </button>
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() => handleAddField(setRecipeNotes)}
                        className="text-blue-600 hover:underline"
                    >
                        + Add Note
                    </button> */}
                    <DnDList
                        items={recipeNotes}
                        setItems={setRecipeNotes}
                        type="input"
                        placeholder="Note"
                    />
                </Field>

                {/* Submit button */}
                <Button
                    type="submit"
                    className="bg-columbia_blue text-gray-800 px-4 py-2 rounded hover:bg-bg-mint hover:text-gray-600 transition-colors duration-300"
                    disabled={creating}
                >
                    {creating ? "Saving..." : "Save Recipe"}
                </Button>
            </Fieldset>
        </form>
    );
}