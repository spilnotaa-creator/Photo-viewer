import { type Photo } from '../types/Photo';

interface PhotoCardProps {
  photo: Photo;
  onClick: (photo: Photo) => void;
  // ВИПРАВЛЕНО: тип має збігатися з PhotoGrid та App.tsx
  onDelete: (e: React.MouseEvent, photo: Photo) => void; 
}

const PhotoCard = ({ photo, onClick, onDelete }: PhotoCardProps) => {
  return (
    <div className="photo-card" onClick={() => onClick(photo)}>
      <button 
        className="delete-btn" 
        onClick={(e) => {
          // Ми просто передаємо подію та об'єкт далі в App.tsx
          // e.stopPropagation() вже додано всередині функції deletePhoto в App.tsx,
          // але можна залишити і тут для подвійного контролю.
          onDelete(e, photo);
        }}
      >
        ✕
      </button>
      
      <img src={photo.url} alt={photo.title} className="photo-image" />
      
      <div className="photo-info">
        <span className="photo-event">{photo.event}</span>
        <h3>{photo.title}</h3>
        <div className="tags">
          {/* ДОДАНО ЗАХИСТ: на випадок, якщо теги прийдуть не масивом */}
          {Array.isArray(photo.tags) ? (
            photo.tags.map((tag, index) => (
              <span key={`${photo.id}-${tag}-${index}`} className="tag">#{tag}</span>
            ))
          ) : (
            <span className="tag">#фото</span>
          )}
        </div>
        <p className="photo-date">{photo.date}</p>
      </div>
    </div>
  );
};

export default PhotoCard;