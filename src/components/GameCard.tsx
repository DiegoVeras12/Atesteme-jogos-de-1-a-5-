import "../styles/game-card.css";
import { useBeepSound } from "../hooks/useBeepSound";

interface Game {
  id: number;
  title: string;
  description: string;
  category: string;
  points: number;
  icon: string;
}

interface GameCardProps {
  game: Game;
}

export default function GameCard({ game }: GameCardProps) {
  const { playBeep } = useBeepSound({
    frequency: 880,   // Um tom um pouco mais agudo
    duration: 70,
    volume: 0.2,
    type: "sine",
  });

  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    // Toca o som
    playBeep();
    
    // Efeito visual de elevação
    event.currentTarget.style.transform = "translateY(-8px)";
    event.currentTarget.style.transition = "transform 0.15s ease";
  };

  const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    // Volta ao normal
    event.currentTarget.style.transform = "translateY(0)";
  };

  return (
    <div 
      className="game-card" 
      data-category={game.category}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ cursor: "pointer", transition: "transform 0.15s ease" }}
    >
      <div className="game-icon-container">
        <div className="game-icon-emoji">{game.icon}</div>
      </div>
      
      <h3>{game.title}</h3>
      <p>{game.description}</p>
      
      <div className="game-category">{game.category}</div>
      
      <div className="game-points">
        ⭐ {game.points} pontos
      </div>
    </div>
  );
}