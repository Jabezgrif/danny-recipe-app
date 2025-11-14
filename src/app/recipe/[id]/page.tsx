'use client';

import { use } from 'react';
import Parse from '@/lib/parseConfig';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, ClockIcon } from '@heroicons/react/24/outline';
// import { ArrowLeft } from 'lucide-react'; // Optional: for icons, install `lucide-react`

export default function RecipeDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [recipe, setRecipe] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<Parse.User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      const user = await Parse.User.currentAsync();
      if (user) setCurrentUser(user);
    }
    fetchUser();
  }, []);

  useEffect(() => {
    const fetchRecipe = async () => {
      const parseQuery: Parse.Query = new Parse.Query('Recipes');
      parseQuery.include('author');
      try {
        const result = await parseQuery.get(id);
        setRecipe(result);
      } catch (error: any) {
        alert(`Error! ${error.message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchRecipe();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-12 h-12 border-4 border-chocolate border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-lg text-gray-600">Recipe not found.</p>
      </div>
    );
  }

  const title = recipe.get('title');
  const image = recipe.get('image')?.url?.() || '/placeholder.png';
  const ingredients = recipe.get('ingredients');
  const steps = recipe.get('steps');
  const description = recipe.get('description');
  const createdAt = recipe.get('createdAt');
  const updatedAt = recipe.get('updatedAt');
  const author = recipe.get('author');
  const authorName = author?.get('name') || 'Unknown';
  const notes = recipe.get('notes');
  const yields = recipe.get('yields');
  const prepTime = recipe.get('prepTime');
  const cookTime = recipe.get('cookTime');

  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto">
      <Link href="/" className="text-chocolate hover:underline flex items-center mb-4">
        <ArrowLeftIcon className="w-4 h-4 mr-1" />
        Back to Recipes
      </Link>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <img src={image} alt={title} className="w-full h-full object-cover" />

        <div className="p-6">
          <h1 className="text-3xl font-extrabold mb-2 text-chocolate">{title}</h1>

          <div className="flex justify-center items-center flex-wrap gap-2 mb-1 text-sm text-gray-600">

            <span>By: <strong>{authorName}</strong></span>


            {createdAt && (
              <span className="before:content-['•'] before:mx-2">
                Created: <strong>{createdAt?.toLocaleDateString() || 'N/A'}</strong>
              </span>
            )}

            {updatedAt && (
              <span className="before:content-['•'] before:mx-2">
                Updated: <strong>{updatedAt?.toLocaleDateString() || 'N/A'}</strong>
              </span>
            )}
          </div>
          <div className="flex justify-center items-center flex-wrap gap-2 mb-4 text-sm text-gray-600">
            {yields && (
              <div>

                <span>Yields: <strong>{yields}</strong></span>
              </div>
            )}
            {prepTime && (
              <div>
                <ClockIcon className="w-4 h-4 inline-block mr-1" />
                <span>
                  Prep Time: <strong>{prepTime}</strong>
                </span>
              </div>
            )}

            {cookTime && (
              <div>
                <ClockIcon className="w-4 h-4 inline-block mr-1" />
                <span>
                  Cook Time: <strong>{cookTime}</strong>
                </span>
              </div>
            )}
          </div>
          <p className="text-gray-600 text-base mb-4">{description}</p>

          {/* Ingredients */}
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Ingredients</h2>
            {Array.isArray(ingredients) ? (
              <ul className="list-disc ml-6 space-y-1 text-gray-700">
                {ingredients.map((item: string, idx: number) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-700">{ingredients}</p>
            )}
          </div>

          {/* Steps */}
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Steps</h2>
            {Array.isArray(steps) ? (
              <ol className="list-decimal ml-6 space-y-2 text-gray-700">
                {steps.map((step: string, idx: number) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            ) : (
              <p className="text-gray-700">{steps}</p>
            )}
          </div>

          {notes &&
            <div className="mt-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Notes</h2>
              {Array.isArray(notes) ? (
                <ul className="list-disc ml-6 space-y-1 text-gray-700">
                  {notes.map((note: string, idx: number) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-700">{notes}</p>
              )}
            </div>
          }
        </div>
      </div>
    </div>
  );
}
