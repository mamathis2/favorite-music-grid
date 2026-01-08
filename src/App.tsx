import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { games, categories, options, gameGradientMap } from "./data";
import type { Game, Category, Track } from "./data";
import "./style.css";
import TrackPreview from "./TrackPreview";
import Footer from "./Footer";

/* ---------- Types ---------- */
type UICategory = Category | "Favorite";
//type Game = string; 

const DEFAULT_GRADIENT = {
  from: "#2c2c2c",
  to: "#3a3a3a",
};

type ActiveCell = {
  game: string;
  category: UICategory;
} | null;

type GridState = Record<string, Record<UICategory, Track | null>>;

/* ---------- Constants ---------- */
const uiCategories: UICategory[] = [...categories, "Favorite"];
const allColumns = [...games, "Favorite"];

/* ---------- App ---------- */
export default function App() {
  const [activeCell, setActiveCell] = useState<ActiveCell>(null);
  const [activeTrack, setActiveTrack] = useState<Track | null>(null);

  const [gridState, setGridState] = useState<GridState>(() =>
	allColumns.reduce((acc, game) => {
	  acc[game] = uiCategories.reduce((cAcc, category) => {
		cAcc[category] = null;
		return cAcc;
	  }, {} as Record<UICategory, Track | null>);
	  return acc;
	}, {} as GridState)
  );

  const [draftValue, setDraftValue] = useState<Track | null>(null);
  const [openCellValue, setOpenCellValue] = useState<Track | null>(null);
  const [dropdownAlign, setDropdownAlign] = useState<"left" | "right">("right");

  //const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLUListElement>(null);

  /* ---------- Outside click: cancel & revert ---------- */
  useEffect(() => {
	function handleClickOutside(e: MouseEvent) {
	  if (
		activeCell &&
		dropdownRef.current &&
		!dropdownRef.current.contains(e.target as Node)
	  ) {
		setDraftValue(openCellValue);
		setActiveCell(null);
	  }
	}

	if (activeCell) {
	  document.addEventListener("mousedown", handleClickOutside);
	}

	return () => {
	  document.removeEventListener("mousedown", handleClickOutside);
	};
  }, [activeCell, openCellValue]);

  useLayoutEffect(() => {
    if (!activeCell || !dropdownRef.current) return;
  
    const dropdown = dropdownRef.current;
    const dropdownWidth = dropdown.offsetWidth;
  
    const cellRect =
      dropdown.parentElement?.getBoundingClientRect();
  
    if (!cellRect) return;
  
    const padding = 0;
  
    const willOverflowRight =
      cellRect.right + dropdownWidth + padding >
      window.innerWidth;
  
    setDropdownAlign(willOverflowRight ? "left" : "right");
  }, [activeCell]);


  /* ---------- Helpers ---------- */
  function openCell(game: string, category: UICategory) {
	const current = gridState[game][category];
	setOpenCellValue(current);
	setDraftValue(current);
	setActiveCell({ game, category });
  }

  function confirmSelection(
	game: string,
	category: UICategory,
	value: Track | null
  ) {
	setGridState((prev) => ({
	  ...prev,
	  [game]: {
		...prev[game],
		[category]: value,
	  },
	}));
	//setActiveTrack(value);
	setActiveCell(null);
  }

  function getFavoriteGameDropdownOptions(category: Category): Track[] {
	// Get all tracks selected in this category across all games
	const selectedTracks = games
	  .map((game) => gridState[game][category])
	  .filter((t): t is Track => t !== null);
	return selectedTracks;
  }

  function getFavoriteCategoryDropdownOptions(game: Game): Track[] {
	// Get all tracks selected in this category across all games
	const selectedTracks = Object.entries(gridState[game]) 
				  .filter( 
					([cat, value]) => 
					  cat !== "Favorite" && value !== null 
				  ) 
				  .map(([, value]) => value as Track)
	return selectedTracks;
  }


  /* ---------- Render ---------- */
  return (
	<div className="container">
	  <div className="grid">
		<div className="corner" />
		{allColumns.map((game) => {
		  const gradient = gameGradientMap[game] ?? DEFAULT_GRADIENT;

		  return (
			<div
			  key={game}
			  className="header"
			  style={{
				"--grad-from": gradient.from,
				"--grad-to": gradient.to,
			  } as React.CSSProperties}
			>
			  {game}
			</div>
		  );
		})}

		{uiCategories.map((category) => (
		  <div key={category} className="row">
			<div className="row-label">{category}</div>

			{allColumns.map((game) => {
			  const isFavoriteGame = game === "Favorite";
			  const isFavoriteCategory = category === "Favorite"; 
		      const gradient = gameGradientMap[game] ?? DEFAULT_GRADIENT;
			  const isActive =
				activeCell?.game === game &&
				activeCell?.category === category;

			  const committedValue = gridState[game][category];

			  // favorite for row dropdown options
			  const dropdownOptions: Track[] = 
				isFavoriteGame && isFavoriteCategory
				? [
					...getFavoriteGameDropdownOptions(category as Category),
					...getFavoriteCategoryDropdownOptions(game as Game),
                  ]
				: isFavoriteGame 
                ? getFavoriteGameDropdownOptions(category as Category)
                : isFavoriteCategory
                ? getFavoriteCategoryDropdownOptions(game as Game)
                : options[game][category as Category] ?? [];

			//  const dropdownOptions = isFavoriteCategory 
			//	? getFavoriteCategoryDropdownOptions(game as Game)
			//	: options[game][category as Category] ?? [];

			  return (
				<div
				  key={`${game}-${category}`}
				  className={`cell ${isActive ? "active" : ""}`}
				  style={{        
					"--grad-from": gradient.from,
					"--grad-to": gradient.to,
				  } as React.CSSProperties}
				  onClick={() => openCell(game, category)}
				>
				  {committedValue ? committedValue.name : ""}

				  {isActive && dropdownOptions.length > 0 && (
					<div className="dropdown-wrapper">
					  <ul ref={dropdownRef} className={`dropdown dropdown-${dropdownAlign}`}>
						<li
						className="clear-option"
						onClick={(e) => {
						  e.stopPropagation();
						  confirmSelection(game, category, null);
						}}
						>
						 
						</li>

						{dropdownOptions.map((item) => (
						<li
						  key={item.youtubeId}
						  className={`dropdown-item ${
							draftValue?.youtubeId === item.youtubeId ? "active" : ""
						  }`}
						  onClick={(e) => {
							e.stopPropagation();
							confirmSelection(game, category, item);
						  }}
						>
						  <button
							className="play-inline"
							onClick={(e) => {
							  e.stopPropagation();
							  setActiveTrack(item);
							}}
						  >
							▶
						  </button>
						  <span className="dropdown-label">{item.name}</span>
						</li>
						))}
					  </ul>

					</div>
				  )}
				</div>
			  );
			})}
		  </div>
		))}
	  </div>

	  <TrackPreview track={activeTrack} />
	  <Footer />
	</div>
  );
}

