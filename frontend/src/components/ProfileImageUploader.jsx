import { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const ProfileImageUploader = () => {
  const { user, setUser } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  if (!user) return null;

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ];
    if (!validTypes.includes(file.type)) {
      setError("Please upload an image (JPEG, PNG, GIF, WebP)");
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setError("Image must be smaller than 5MB");
      return;
    }

    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("profile_image", file);

      const response = await axios.put("/api/auth/profile-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data?.user) {
        setUser(response.data.user);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to upload profile image"
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="flex items-center space-x-4 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
      <div>
        <img
          src={
            user.profile_image_url ||
            "https://via.placeholder.com/64?text=U"
          }
          alt={user.full_name}
          className="w-16 h-16 rounded-full object-cover border border-gray-200"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://via.placeholder.com/64?text=U";
          }}
        />
      </div>
      <div className="flex-1">
        <p className="text-sm font-semibold text-gray-800">
          {user.full_name}
        </p>
        <p className="text-xs text-gray-500 mb-2">
          Update your profile picture. This will appear in the top navbar.
        </p>
        <label className="inline-flex items-center px-3 py-2 bg-primary-600 text-white text-xs font-medium rounded-md cursor-pointer hover:bg-primary-700 transition">
          <span>{uploading ? "Uploading..." : "Change Profile Image"}</span>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>
        {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      </div>
    </div>
  );
};

export default ProfileImageUploader;


