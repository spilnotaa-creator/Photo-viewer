import { type Photo } from "./types/Photo";
import PhotoGrid from "./components/PhotoGrid";
import "./App.css";
import PhotoModal from "./components/PhotoModal";
import { useState, useEffect, useCallback } from "react";
import appLogo from "./assets/picture-svgrepo-com.svg";
import { supabase } from "./supabaseClient";

function App() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newEvent, setNewEvent] = useState("");
  const [newTags, setNewTags] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  // 1. Оптимізована функція завантаження
  const fetchPhotos = useCallback(async () => {
    try {
      const { data, error } = await supabase.from("photos").select("*");
      if (error) throw error;
      if (data) {
        const sortedData = [...data].sort((a, b) => Number(b.id) - Number(a.id));
        setPhotos(sortedData);
      }
    } catch (error) {
      console.error("Помилка завантаження фото:", error);
    }
  }, []);

  // 2. REALTIME ПІДПИСКА (запобігає миганню при додаванні/видаленні)
  useEffect(() => {
    fetchPhotos();

    const channel = supabase
      .channel("db-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "photos" },
        () => {
          fetchPhotos(); // Оновлюємо дані тільки коли в БД реально щось змінилось
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchPhotos]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        alert("Файл занадто великий! Оберіть фото до 5 МБ.");
        return;
      }
      setImageFile(file);
      // Створюємо тимчасовий URL для прев'ю, не завантажуючи файл в стейт як Base64
      setNewUrl(URL.createObjectURL(file));
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newEvent.trim() || (!newUrl.trim() && !imageFile)) {
      alert("Заповніть усі поля!");
      return;
    }

    setIsUploading(true);

    try {
      let finalUrl = newUrl;

      if (imageFile) {
        const fileName = `${Date.now()}_${imageFile.name.replace(/\s+/g, "_")}`;
        const { error: uploadError } = await supabase.storage
          .from("image")
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("image")
          .getPublicUrl(fileName);

        finalUrl = publicUrlData.publicUrl;
      }

      const tagsArray = newTags.split(",").map(t => t.trim()).filter(t => t !== "");

      const { error: dbError } = await supabase.from("photos").insert([
        {
          title: newTitle,
          url: finalUrl,
          event: newEvent,
          tags: tagsArray.length > 0 ? tagsArray : ["фото"],
          date: new Date().toLocaleDateString("uk-UA"),
        },
      ]);

      if (dbError) throw dbError;

      // ОЧИЩЕННЯ БЕЗ fetchPhotos (Realtime сам оновить список)
      setNewTitle("");
      setNewUrl("");
      setNewEvent("");
      setNewTags("");
      setImageFile(null);
      
    } catch (error) {
      console.error("Помилка додавання:", error);
      alert("Не вдалося додати фото.");
    } finally {
      setIsUploading(false);
    }
  };

 // Додайте тип React.MouseEvent у параметри
const deletePhoto = async (e: React.MouseEvent, photo: Photo) => {
  // 1. ВАЖЛИВО: Зупиняємо клік, щоб не відкривалася модалка при натисканні на видалення
  e.stopPropagation();

  // 2. Тепер window.confirm спрацює ТІЛЬКИ після реального кліку
  if (window.confirm(`Видалити "${photo.title}" назавжди зі сховища?`)) {
    try {
      setIsUploading(true); // Використовуємо цей же стан, щоб заблокувати інтерфейс на час видалення

      // 3. Видалення фізичного файлу зі Storage
      const fileName = photo.url.split('/').pop();
      if (fileName && photo.url.includes("supabase.co/storage")) {
        const { error: storageError } = await supabase.storage
          .from("image")
          .remove([fileName]);

        if (storageError) {
          console.error("Помилка Storage:", storageError.message);
        } else {
          console.log("Файл видалено зі сховища");
        }
      }

      // 4. Видалення запису з Таблиці
      const { error: dbError } = await supabase
        .from("photos")
        .delete()
        .eq("id", photo.id);

      if (dbError) throw dbError;

      // 5. Оновлюємо локальний стейт
      setPhotos(prev => prev.filter(p => p.id !== photo.id));
      
      // Якщо це фото було відкрите в модалці — закриваємо її
      if (selectedPhoto?.id === photo.id) setSelectedPhoto(null);

      console.log("Запис видалено з БД");
    } catch (error: any) {
      console.error("Помилка видалення:", error.message);
      alert("Не вдалося повністю видалити фото.");
    } finally {
      setIsUploading(false);
    }
  }
};

  const filteredPhotos = photos.filter(photo => {
    const query = searchQuery.toLowerCase();
    return (
      photo.title.toLowerCase().includes(query) ||
      photo.event.toLowerCase().includes(query) ||
      (Array.isArray(photo.tags) && photo.tags.some(tag => tag.toLowerCase().includes(query)))
    );
  });

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem("theme", newTheme ? "dark" : "light");
  };

  return (
    <div className="app-container" data-theme={isDarkMode ? "dark" : "light"}>
      <div className="main-content-wrapper">
        <aside className="sidebar">
          <header className="sidebar-header">
            <div className="logo-section">
              <img src={appLogo} alt="Logo" className="logo-image" />
              <h1 className="brand-name">SPILNOTA-<span className="accent">A</span></h1>
            </div>
            <button className="theme-toggle" type="button" onClick={toggleTheme}>
              {isDarkMode ? "☀️ Світла" : "🌙 Темна"}
            </button>
          </header>

          <form className="add-photo-form" onSubmit={handleAddPhoto} autoComplete="off">
            <div className="form-grid">
              <input type="text" placeholder="Назва..." value={newTitle} onChange={e => setNewTitle(e.target.value)} disabled={isUploading} />
              <input type="text" placeholder="Подія..." value={newEvent} onChange={e => setNewEvent(e.target.value)} disabled={isUploading} />
              <input type="text" placeholder="Теги..." value={newTags} onChange={e => setNewTags(e.target.value)} disabled={isUploading} />
              
              <div className="upload-section">
                <input type="text" placeholder="URL..." value={imageFile ? "Файл обрано" : newUrl} onChange={e => setNewUrl(e.target.value)} disabled={!!imageFile || isUploading} />
                <div className="or-divider">або</div>
                <label className={`custom-file-upload ${isUploading ? 'disabled' : ''}`}>
                  <input type="file" accept="image/*" onChange={handleFileChange} hidden disabled={isUploading} />
                  <span>📁 Обрати файл</span>
                </label>
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={isUploading}>
              {isUploading ? "Завантаження..." : "Додати в альбом"}
            </button>
          </form>
        </aside>

        <main className="main-gallery">
          <div className="search-container">
            <input type="text" className="search-input" placeholder="Пошук..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          </div>
          <p className="stats">Знайдено: {filteredPhotos.length} із {photos.length}</p>
          <PhotoGrid photos={filteredPhotos} onPhotoClick={setSelectedPhoto} onDelete={deletePhoto} />
        </main>
      </div>

      <PhotoModal 
        photo={selectedPhoto} 
        onClose={() => setSelectedPhoto(null)} 
        onNext={() => {
           const idx = photos.findIndex(p => p.id === selectedPhoto?.id);
           setSelectedPhoto(photos[(idx + 1) % photos.length]);
        }}
        onPrev={() => {
           const idx = photos.findIndex(p => p.id === selectedPhoto?.id);
           setSelectedPhoto(photos[(idx - 1 + photos.length) % photos.length]);
        }}
      />
    </div>
  );
}

export default App;