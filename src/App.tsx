import { useEffect, useState, useMemo, useCallback } from "react";


interface Pokemon {
  name: string;
  url: string; 
}

interface CarouselPokemonImage {
  id: number;
  src: string;
  alt: string;
}

interface PokemonDetails {
  name: string;
  id: number;
  height: number;
  weight: number;
  abilities: { ability: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
  types: { type: { name: string } }[];
}


export default function App() {
  const [pokemons, setPokemons] = useState<Pokemon[]>([]);
  const [carouselImages, setCarouselImages] = useState<CarouselPokemonImage[]>([]); 
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pokemonsPerPage = 12; // Adjusted for a nice grid flow (4 rows of 3, or 3 rows of 4)

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonDetails | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);


  // --- API FETCH EFFECTS ---

  useEffect(() => {
    setLoading(true);
    // Fetch a larger list for better pagination/search experience (e.g., first 151 Kanto Pokémon)
    fetch("https://pokeapi.co/api/v2/pokemon?limit=151") 
      .then(res => res.json())
      .then(data => {
        setPokemons(data.results);
        setLoading(false);
      })
      .catch(error => {
        console.error("Error fetching main Pokémon:", error);
        setLoading(false);
      });

    const carouselIds = [25, 6, 143, 150, 249];
    const fetchedCarouselImages: CarouselPokemonImage[] = carouselIds.map(id => ({
        id: id,
        src: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
        alt: `Pokemon ${id}`,
    }));
    setCarouselImages(fetchedCarouselImages);

  }, []);

  useEffect(() => {
    if (carouselImages.length > 0) {
      const slideInterval = setInterval(() => {
        setCurrentSlide((prevSlide) => (prevSlide + 1) % carouselImages.length);
      }, 5000);
      return () => clearInterval(slideInterval);
    }
  }, [carouselImages]);


  // --- SEARCH, PAGINATION & MODAL LOGIC ---

  // 1. Filtering Logic (Memoized for performance)
  const filteredPokemons = useMemo(() => {
    const lowerCaseSearch = searchTerm.toLowerCase();
    return pokemons.filter(p => p.name.includes(lowerCaseSearch));
  }, [pokemons, searchTerm]);

  // 2. Pagination Calculation (Memoized for performance)
  const totalPages = Math.ceil(filteredPokemons.length / pokemonsPerPage);
  const currentPokemons = useMemo(() => {
    const startIndex = (currentPage - 1) * pokemonsPerPage;
    const endIndex = startIndex + pokemonsPerPage;
    return filteredPokemons.slice(startIndex, endIndex);
  }, [filteredPokemons, currentPage, pokemonsPerPage]);

  const goToPage = (page: number) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };
  
  // 3. Detail Fetching Function
  const fetchPokemonDetails = useCallback(async (pokemonUrl: string) => {
    setIsDetailLoading(true);
    setIsModalOpen(true);
    try {
      const res = await fetch(pokemonUrl);
      const data: PokemonDetails = await res.json();
      setSelectedPokemon(data);
    } catch (error) {
      console.error("Failed to fetch pokemon details:", error);
      setSelectedPokemon(null);
    } finally {
      setIsDetailLoading(false);
    }
  }, []);
  
  // Reset page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedPokemon(null);
  };


  // --- RENDER ---
  return (
    <main className="min-h-screen bg-gradient-to-br from-red-50 to-blue-50 flex flex-col items-center">
      
      {/* 🚀 Header Section: Hero Banner with Carousel */}
      <header className="relative w-full h-[400px] md:h-[550px] overflow-hidden shadow-xl mb-12">
        <div className="absolute inset-0 bg-gradient-to-br from-red-700 via-blue-700 to-yellow-500 opacity-80 z-0"></div>
        
        {carouselImages.map((image, idx) => (
          <img
            key={image.id}
            src={image.src}
            alt={image.alt}
            className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-1000 ease-in-out
                        ${idx === currentSlide ? 'opacity-100 scale-105' : 'opacity-0 scale-100'}`}
            loading="lazy"
            style={{ filter: 'brightness(0.6)' }}
          />
        ))}

        <div className="relative z-10 flex flex-col items-center justify-center h-full text-white p-4 text-center">
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter drop-shadow-lg mb-4 leading-tight">
            <span className="bg-gradient-to-r from-yellow-300 to-red-500 bg-clip-text text-transparent">
              Explora el Mundo Pokémon
            </span>
          </h1>
          <p className="text-lg md:text-2xl max-w-2xl font-light drop-shadow-md">
            Descubre tu Pokémon favorito, desde Kanto hasta las últimas regiones.
            ¡Hazte con todos!
          </p>
          <button onClick={() => window.scrollTo({ top: 600, behavior: 'smooth' })} 
                  className="mt-8 px-8 py-3 bg-yellow-400 text-gray-900 font-bold rounded-full 
                             text-lg shadow-lg hover:bg-yellow-300 transition-colors duration-300 transform hover:scale-105">
            Ver la Galería
          </button>
        </div>

        <div className="absolute bottom-4 left-0 right-0 flex justify-center z-20">
            {carouselImages.map((_, idx) => (
                <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-2 w-2 mx-1 rounded-full bg-white transition-all duration-300
                                ${idx === currentSlide ? 'w-6 bg-yellow-400' : 'opacity-50'}`}
                ></button>
            ))}
        </div>
      </header>

      {/* Main Content Area */}
      <div className="w-full max-w-7xl px-4 md:px-8 pb-10">

        {/* Search and Title Section */}
        <h2 className="text-4xl font-extrabold text-gray-800 text-center mb-6 mt-6">
          <span className="pb-2 border-b-4 border-red-500">Nuestros Pokémon</span>
        </h2>
        
        <div className="flex justify-center mb-10">
            <input
                type="text"
                placeholder="Busca un Pokémon por nombre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full max-w-xl p-3 border-2 border-red-400 rounded-full shadow-lg focus:ring-2 focus:ring-red-600 focus:border-red-600 transition duration-200 text-gray-700"
            />
        </div>


        {/* ⚙️ Loading State */}
        {loading && (
            <div className="flex justify-center items-center h-64 text-xl text-gray-500">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mr-3"></div>
                Cargando Pokémon...
            </div>
        )}
        
        {/* 🖼️ Pokémon Grid */}
        {!loading && filteredPokemons.length === 0 && (
            <div className="text-center text-xl text-gray-500 h-64 flex items-center justify-center">
                No se encontraron Pokémon con ese nombre.
            </div>
        )}

        {!loading && filteredPokemons.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 md:gap-8">
            {currentPokemons.map((p) => {
              // We need to extract the ID from the URL, as the index is not reliable after filtering/slicing
              const urlParts = p.url.split('/');
              const id = parseInt(urlParts[urlParts.length - 2]);
              const img = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

              return (
                <div
                  key={p.name}
                  onClick={() => fetchPokemonDetails(p.url)} // Click opens modal
                  className="group relative bg-white border border-gray-100 rounded-3xl p-5 md:p-6 text-center 
                             shadow-xl transition-all duration-300 transform 
                             hover:scale-[1.03] hover:shadow-2xl hover:border-red-400 
                             overflow-hidden cursor-pointer"
                >
                  
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-red-50/70 to-yellow-50/70 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  
                  <div className="relative z-10 mx-auto w-32 h-32 md:w-36 md:h-36 mb-4">
                    <img
                      src={img}
                      alt={p.name}
                      className="w-full h-full object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.2)] group-hover:scale-[1.05] transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  
                  <div className="relative z-10">
                    <p className="capitalize text-xl font-bold text-gray-800 tracking-wide truncate">
                      {p.name}
                    </p>
                    <p className="text-sm font-mono text-red-500 mt-1">
                      No. {id.toString().padStart(3, "0")}
                    </p>
                  </div>

                   <div className="absolute top-0 right-0 w-8 h-8 bg-red-500 rounded-bl-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                   <div className="absolute bottom-0 left-0 w-8 h-8 bg-blue-500 rounded-tr-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                </div>
              )
            })}
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && filteredPokemons.length > pokemonsPerPage && (
          <div className="flex justify-center items-center space-x-2 mt-10">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-red-500 text-white rounded-full disabled:opacity-50 hover:bg-red-600 transition-colors"
            >
              Anterior
            </button>
            <span className="text-lg font-semibold text-gray-700">
              Página {currentPage} de {totalPages}
            </span>
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-red-500 text-white rounded-full disabled:opacity-50 hover:bg-red-600 transition-colors"
            >
              Siguiente
            </button>
          </div>
        )}
      </div>

      {/* 💎 Pokemon Detail Modal */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black bg-opacity-70 flex items-center justify-center p-4"
          onClick={closeModal} // Click outside closes the modal
        >
          <div 
            className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden relative transform transition-all duration-300 scale-100"
            onClick={(e) => e.stopPropagation()} // Prevent click inside from closing
          >
            <button
              onClick={closeModal}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-900 text-3xl font-bold p-1 leading-none z-20"
            >
              &times;
            </button>
            
            {isDetailLoading || !selectedPokemon ? (
                <div className="flex flex-col items-center justify-center p-8 h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-red-500 mb-4"></div>
                    <p className="text-gray-600">Cargando detalles...</p>
                </div>
            ) : (
                <div className="p-6">
                    {/* Header: Name and ID */}
                    <div className="text-center bg-red-50 p-4 rounded-t-xl mb-4">
                        <h3 className="capitalize text-4xl font-black text-gray-800">
                            {selectedPokemon.name}
                        </h3>
                        <p className="text-lg font-mono text-red-600 mt-1">
                            No. {selectedPokemon.id.toString().padStart(3, "0")}
                        </p>
                    </div>

                    {/* Image */}
                    <div className="text-center mb-4">
                        <img
                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${selectedPokemon.id}.png`}
                            alt={selectedPokemon.name}
                            className="mx-auto w-40 h-40 object-contain drop-shadow-xl"
                        />
                    </div>

                    {/* Types */}
                    <div className="flex justify-center space-x-2 mb-4">
                        {selectedPokemon.types.map(t => (
                            <span 
                                key={t.type.name}
                                className={`px-4 py-1 rounded-full text-white font-semibold text-sm capitalize shadow-md`}
                                style={{ backgroundColor: getTypeColor(t.type.name) }}
                            >
                                {t.type.name}
                            </span>
                        ))}
                    </div>

                    {/* Basic Info */}
                    <div className="flex justify-around text-center mb-6 border-b pb-4">
                        <div>
                            <p className="text-2xl font-bold text-gray-800">{(selectedPokemon.height / 10).toFixed(1)} m</p>
                            <p className="text-xs text-gray-500">Altura</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-800">{(selectedPokemon.weight / 10).toFixed(1)} kg</p>
                            <p className="text-xs text-gray-500">Peso</p>
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-800 capitalize">
                                {selectedPokemon.abilities[0]?.ability.name || 'N/A'}
                            </p>
                            <p className="text-xs text-gray-500">Habilidad Principal</p>
                        </div>
                    </div>

                    {/* Stats */}
                    <h4 className="text-center text-xl font-bold text-gray-700 mb-3">Estadísticas Base</h4>
                    <div className="space-y-2">
                        {selectedPokemon.stats.map(s => (
                            <div key={s.stat.name} className="flex items-center">
                                <span className="w-24 text-sm font-medium capitalize text-gray-600">
                                    {getStatName(s.stat.name)}:
                                </span>
                                <div className="flex-grow bg-gray-200 rounded-full h-2.5 mx-2">
                                    <div 
                                        className="h-2.5 rounded-full"
                                        style={{ width: `${Math.min(s.base_stat / 2.55, 100)}%`, backgroundColor: getStatColor(s.stat.name) }} // Max 100% for bar
                                    ></div>
                                </div>
                                <span className="text-sm font-bold text-gray-800 w-8 text-right">{s.base_stat}</span>
                            </div>
                        ))}
                    </div>

                </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}


const getTypeColor = (type: string): string => {
    switch (type) {
        case 'fire': return '#F08030';
        case 'water': return '#6890F0';
        case 'grass': return '#78C850';
        case 'electric': return '#F8D030';
        case 'ice': return '#98D8D8';
        case 'fighting': return '#C03028';
        case 'poison': return '#A040A0';
        case 'ground': return '#E0C068';
        case 'flying': return '#A890F0';
        case 'psychic': return '#F85888';
        case 'bug': return '#A8B820';
        case 'rock': return '#B8A038';
        case 'ghost': return '#705898';
        case 'dragon': return '#7038F8';
        case 'steel': return '#B8B8D0';
        case 'fairy': return '#EE99AC';
        default: return '#A8A878'; // Normal
    }
};

const getStatColor = (stat: string): string => {
    switch (stat) {
        case 'hp': return '#FE0000';
        case 'attack': return '#FF7F2F';
        case 'defense': return '#F8D030';
        case 'special-attack': return '#6890F0';
        case 'special-defense': return '#78C850';
        case 'speed': return '#F85888';
        default: return '#444444';
    }
};

const getStatName = (stat: string): string => {
    switch (stat) {
        case 'hp': return 'HP';
        case 'attack': return 'Ataque';
        case 'defense': return 'Defensa';
        case 'special-attack': return 'Ataque Esp.';
        case 'special-defense': return 'Defensa Esp.';
        case 'speed': return 'Velocidad';
        default: return stat;
    }
};