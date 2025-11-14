'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from "next/image";
import Parse from "@/lib/parseConfig"
import { Card, CardHeader, CardBody, CardFooter, Divider } from "@heroui/react";
import { ToastContainer, toast } from 'react-toastify';
import { Spinner } from "@heroui/react";
import { StarIcon } from '@heroicons/react/24/outline';
import { StarIcon as SolidStarIcon } from '@heroicons/react/24/solid';
import { MagnifyingGlassIcon, MicrophoneIcon } from '@heroicons/react/24/outline';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import PaginationBar from './Components/PaginationBar';
import Truncate from './Components/Truncate';



export default function Home() {
  const [recipes, setRecipes] = useState<Parse.Object[]>([]);
  const [favorites, setFavourites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const [totalPages, setTotalPages] = useState(1);
  const [searchValue, setSearchValue] = useState('');
  const router = useRouter();
  const pathname = usePathname();

  const search = searchParams.get('search') || '';
  const page = parseInt(searchParams.get('page') || '1');


  useEffect(() => {
    const readTodos = async (searchTerm = '', page = 1, limit = 6): Promise<boolean> => {
      const parseQuery: Parse.Query = new Parse.Query('Recipes');

      // Add this: Ensure author pointer is included with required fields
      parseQuery.include('author', ['username', 'name']); // Include specific fields

      if (searchTerm) {
        parseQuery.matches('title', searchTerm, 'i');
      }

      const count = await parseQuery.count(); // total count
      const totalPages = Math.ceil(count / limit);
      setTotalPages(totalPages);

      parseQuery.limit(limit);
      parseQuery.skip((page - 1) * limit);
      // parseQuery.include('author');

      try {
        const recipesList: Parse.Object[] = await parseQuery.find();
        recipesList.forEach((recipe) => {
          console.log('Recipe:', recipe);
          const author = recipe.get('author');
          console.log('Author:', author);
        });
        setRecipes(recipesList);
        return true;
      } catch (error: any) {
        alert(`Error! ${error.message}`);
        return false;
      } finally {
        setLoading(false);
      }
    };

    readTodos(search, page);
  }, [search, page]);


  // useEffect(() => {
  //   readTodos(search, page);
  // }, [search, page]);

  useEffect(() => {
    const fetchFavorites = async () => {
      const user = Parse.User.current();
      if (!user) return;

      const relation = user.relation("favourites");
      const favRecipes = await relation.query().find();
      setFavourites(new Set(favRecipes.map(r => r.id).filter((id): id is string => typeof id === 'string')));
    };

    fetchFavorites();
  }, []);

  const toggleFavorite = async function (recipe: Parse.Object) {
    const user = Parse.User.current();
    if (!user) {
      alert("Please log in to favorite recipes.");
      return;
    }

    const relation = user.relation("favourites");
    const recipeId = recipe.id ?? "";

    const query = relation.query();
    query.equalTo("objectId", recipeId);
    const existing = await query.first();

    try {
      if (existing) {
        relation.remove(recipe);
        await user.save();
        setFavourites(prev => {
          const updated = new Set(prev);
          updated.delete(recipeId);

          return updated;
        });
        toast.info("Recipe removed from favourites");
      } else {
        relation.add(recipe);
        await user.save();
        setFavourites(prev => new Set(prev).add(recipeId));
        toast.info("Recipe added to favourites");
      }
    } catch (error) {
      console.error("Error updating favorites", error);
      alert("Failed to update favourite.");
      toast.error("Failed to update favourite.");
    }
  }
  const handleSearch = (term: string) => {

    term = term.trim();
    const params = new URLSearchParams(searchParams);
    if (term) {
      params.set('search', term);
    } else {
      params.delete('search');
    }
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-12 h-12 border-4 border-chocolate border-t-transparent rounded-full animate-spin" aria-label='Loading recipes...' />
      </div>
    )
  }
  return (
<>
    <section id="header" className="dark">
				<header>
					<h1>Welcome to Daniel's Delightful Bakes</h1>
					<p>Where you baking dreams become reality</p>
				</header>
				<footer>
					<a href="#first" className="button scrolly">View all recipes</a>
				</footer>
			</section>

    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-2 text-center">Home</h1>

      <div className="max-w-md mx-auto mb-6">
        <label htmlFor="default-search" className="sr-only">Search</label>
        <div className="relative w-full">
          <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-500" />
          </div>
          <input type="text" id="default-search" defaultValue={search} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-10 p-2.5  dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" placeholder="Search for Recipes..." onChange={(e) => {
            handleSearch(e.target.value);
          }} required />
          <button type="button" className="absolute inset-y-0 end-0 flex items-center pe-3">
            <MicrophoneIcon className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      </div>


      <div className="grid gap-6 md:grid-cols-3">
        {recipes.map(recipe => (

          <Card key={recipe.id} className="shadow-lg hover:shadow-xl transition-shadow duration-300">
            <Link key={recipe.id} href={`/recipe/${recipe.id}`}>
              <CardHeader>
                <Image
                  src={recipe.get('image').url() || '/placeholder.png'}
                  alt={recipe.get('title')}
                  width={300}
                  height={200}
                  className="w-full h-48 object-cover rounded-t-md"
                />
              </CardHeader>
              <CardBody className='space-y-2 p-4'>
                <h2 className="text-xl font-header text-chocolate">{recipe.get('title')}</h2>
                <p className="text-gray-600 mt-2">
                  <Truncate text={recipe.get('description')} maxLength={200} />
                </p>
              </CardBody>
            </Link>
            <hr style={{ borderTop: '2px solid #ccc'}} />
            {/* <Divider className="my-2" /> */}
            <CardFooter className="flex items-center justify-between px-4 py-2">
              <span className="text-sm text-gray-500">By {recipe.get('author')?.get('name') ?? 'Unknown'}</span>
              <button
                type="button"
                className="p-1 rounded-full hover:bg-gray-100 transition"
                aria-label="Add to favorites"
                onClick={() => toggleFavorite(recipe)}
              >
                {favorites.has(recipe.id ?? "") ? (
                  <SolidStarIcon className="h-5 w-5 text-yellow-500" />
                ) : (
                  <StarIcon className="h-5 w-5 text-yellow-500" />
                )}
              </button>
            </CardFooter>
          </Card>

        ))}
      </div>
      <div className="flex justify-center items-center gap-4 mt-8">
        <PaginationBar totalPages={totalPages} currentPage={page} />
      </div>

    </div>
    </>
  );
}
