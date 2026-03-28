// src/components/PhotoModal.tsx
import { type Photo } from '../types/Photo';
// 1. Додай Variants в імпорт
import { motion, AnimatePresence, type Variants } from 'framer-motion'; 

interface PhotoModalProps {
  photo: Photo | null;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

// 2. Явно вкажи тип : Variants
const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    transition: { type: 'spring', damping: 20, stiffness: 300 } 
  },
  exit: { 
    opacity: 0, 
    scale: 0.8, 
    transition: { duration: 0.2 } 
  }
};

const PhotoModal = ({ photo, onClose, onNext, onPrev }: PhotoModalProps) => {
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          className="modal-overlay"
          onClick={handleOverlayClick}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <button className="nav-btn prev-btn" onClick={(e) => { e.stopPropagation(); onPrev(); }}>‹</button>

          <motion.div 
            className="modal-content"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <button className="modal-close" onClick={onClose}>✕</button>
            
            <div className="modal-image-container">
              <motion.img 
                key={photo.url} 
                src={photo.url} 
                alt={photo.title} 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
            </div>
            
            <div className="modal-details">
              <span className="modal-event">{photo.event}</span>
              <h2>{photo.title}</h2>
              <div className="modal-tags">
                {photo.tags.map(tag => (
                  <span key={tag} className="tag">#{tag}</span>
                ))}
              </div>
              <p className="modal-date">{photo.date}</p>
            </div>
          </motion.div>

          <button className="nav-btn next-btn" onClick={(e) => { e.stopPropagation(); onNext(); }}>›</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PhotoModal;