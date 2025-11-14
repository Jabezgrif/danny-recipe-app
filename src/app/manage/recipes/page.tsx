'use client';

import { useEffect, useState } from 'react';
import Parse from "@/lib/parseConfig";
import ConfirmModal from "@/app/Components/ConfirmModal";
import { ToastContainer, toast } from 'react-toastify';
import Link from 'next/link';
import { useAuth } from '@/app/AuthContext';

export default function ManageRecipes() {
    const [recipes, setRecipes] = useState<any[]>([]);
    const [showDelModal, setShowDelModal] = useState(false);
    const [recipeToDelete, setRecipeToDelete] = useState<any>(null);
    const [publicID, setPublicID] = useState('');
    const [deleting, setDeleting] = useState(false)
    const { user, setUser } = useAuth();
    const [loading, setLoading] = useState(true);

    // Fetch the current user when the component mounts
    useEffect(() => {
        async function fetchUserRecipes() {
            const user = await Parse.User.currentAsync();
            if (user) {
                setUser(user);
                const parseQuery: Parse.Query = new Parse.Query('Recipes');
                parseQuery.equalTo('author', user);
                parseQuery.include('author');
                try {
                    const recipesList: Parse.Object[] = await parseQuery.find();
                    setRecipes(recipesList);
                    return true;
                } catch (error: any) {
                    alert(`Error! ${error.message}`);
                    return false;
                } finally {
                    setLoading(false);
                }
            }
        }
        fetchUserRecipes();
    }, []);



    const onDeleteClick = (post: any) => {
        setRecipeToDelete(post);
        setShowDelModal(true);
    };

    const handleConfirm = async () => {
        if (!recipeToDelete) return;
        try {
            setDeleting(true);
            const delRecipe = recipeToDelete;
            await toast.promise(
                delRecipe.destroy(),
                {
                    pending: 'Deleting post...',
                    success: 'Post deleted successfully!',
                    error: 'Failed to delete post.'
                }
            );
            setShowDelModal(false);
            setRecipeToDelete(null);

        } catch (error: any) {
            toast.error(`Error deleting post: ${error.message}`);
        } finally {
            setDeleting(false);
            
        }

    }

    if (!user) {
        return (
            <div className="max-w-5xl mx-auto p-6">
                <h1 className="text-2xl font-bold mb-6 text-center">Your Blog Posts</h1>
                <div className="text-center mt-5">Please log in to manage your recipes.</div>;
            </div>
        )
    }
    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="w-12 h-12 border-4 border-chocolate border-t-transparent rounded-full animate-spin" aria-label='Loading recipes...' />
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto p-6">
            <h1 className="text-2xl font-bold mb-6 text-center">Your Blog Posts</h1>

            {recipes.length === 0 ? (
                <p className="text-center text-gray-600">You haven’t posted anything yet.</p>
            ) : (
                <div className="space-y-6">
                    {recipes.map((recipe) => (
                        <div key={recipe.id} className="p-4 border rounded-md bg-white shadow">
                            <h2 className="text-xl font-semibold">{recipe.get('title')}</h2>
                            <p className="text-sm text-gray-500 mb-2">
                                Description: <span className="font-medium">{recipe.get('description')}</span>
                            </p>
                            <Link
                                href={`/recipe/edit/${recipe.id}`}
                                className="bg-sky-500 hover:bg-sky-700 inline-block px-4 py-2 rounded-full text-white"
                            >
                                Edit
                            </Link>
                            <button
                                onClick={() => onDeleteClick(recipe)}
                                className="bg-red-500 hover:bg-red-700 inline-block px-4 py-2 rounded-full text-white ml-2"
                                disabled={deleting}
                            >
                                {deleting ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmModal
                open={showDelModal}
                message="This action cannot be undone."
                onCancel={() => {
                    setShowDelModal(false);
                    setRecipeToDelete(null);
                }}
                onConfirm={handleConfirm}
                deleting={deleting}
                title='Are you sure you want to delete this post?'
            />
        </div>
    );
}

