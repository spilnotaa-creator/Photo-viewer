import { type Photo } from '../types/Photo';
import PhotoCard from './PhotoCard';
import { motion, type Variants } from 'framer-motion';

interface PhotoGridProps {
  photos: Photo[];
  onPhotoClick: (photo: Photo) => void;
  // ВИПРАВЛЕНО: додаємо передачу події та всього об'єкта photo
  onDelete: (e: React.MouseEvent, photo: Photo) => void; 
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15,
    },
  },
};

const PhotoGrid = ({ photos, onPhotoClick, onDelete }: PhotoGridProps) => {
  return (
    <motion.div
      className="photo-grid"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {photos.map((photo) => (
        <motion.div key={photo.id} variants={cardVariants}>
          <PhotoCard 
            photo={photo} 
            onClick={onPhotoClick}
            onDelete={onDelete} 
          />
        </motion.div>
      ))}
    </motion.div>
  );
};

export default PhotoGrid;