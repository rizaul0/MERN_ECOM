import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Profileedit.css";

function ProfileEdit() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: {
      fullName: "",
      address: "",
      city: "",
      state:"",
      postalCode: "",
      country: "India",
    },
  });

  // =====================================
  // GET PROFILE
  // =====================================

  useEffect(() => {
    const fetchProfile = async () => {
      const token =
        localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5000/api/auth/profile",
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

        const user = response.data;

        setFormData({
          name: user.name || "",
          phone: user.phone || "",

          address: {
            fullName:
              user.address?.fullName ||
              user.name ||
              "",

            address:
              user.address?.address ||
              "",

            city:
              user.address?.city ||
              "",
            state:
              user.address?.state ||
              "",

            postalCode:
              user.address?.postalCode ||
              "",

            country:
              user.address?.country ||
              "India",
          },
        });

      } catch (error) {
        console.error(
          "PROFILE ERROR:",
          error
        );

        if (
          error.response?.status === 401
        ) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          navigate("/login");
          return;
        }

        setError(
          error.response?.data?.message ||
            "Unable to load profile"
        );

      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);


  // =====================================
  // HANDLE INPUT
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };


  // =====================================
  // HANDLE ADDRESS INPUT
  // =====================================

  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,

      address: {
        ...previous.address,
        [name]: value,
      },
    }));
  };


  // =====================================
  // SAVE PROFILE
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Basic validation
    if (!formData.name.trim()) {
      setError("Name is required.");
      return;
    }

    if (
      formData.phone &&
      !/^[0-9]{10}$/.test(
        formData.phone
      )
    ) {
      setError(
        "Phone number must contain 10 digits."
      );
      return;
    }

    setSaving(true);

    try {
      const token =
        localStorage.getItem("token");

      const response = await axios.put(
        "http://localhost:5000/api/auth/profile",

        formData,

        {
          headers: {
            Authorization:
              `Bearer ${token}`,

            "Content-Type":
              "application/json",
          },
        }
      );

      const updatedUser =
        response.data.user;

      // Update localStorage as well
      localStorage.setItem(
        "user",
        JSON.stringify({
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
          role: updatedUser.role,
        })
      );

      setSuccess(
        "Profile updated successfully!"
      );

      // Give user a moment to see success
      setTimeout(() => {
        navigate("/profile");
      }, 800);

    } catch (error) {
      console.error(
        "UPDATE PROFILE ERROR:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to update profile."
      );

    } finally {
      setSaving(false);
    }
  };


  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="profile-edit-page">

        <div className="profile-edit-card">

          <h2>
            Loading profile...
          </h2>

        </div>

      </div>
    );
  }


  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="profile-edit-page">

      <div className="profile-edit-container">

        {/* HEADER */}

        <div className="profile-edit-header">

          <div>

            <Link
              to="/profile"
              className="back-profile"
            >
              ← Back to Profile
            </Link>

            <h1>
              Edit Profile
            </h1>

            <p>
              Update your personal
              information and address.
            </p>

          </div>

        </div>


        {/* CARD */}

        <div className="profile-edit-card">

          {error && (
            <div className="edit-error">
              {error}
            </div>
          )}

          {success && (
            <div className="edit-success">
              {success}
            </div>
          )}


          <form
            onSubmit={handleSubmit}
          >

            {/* =========================
                PERSONAL INFORMATION
            ========================= */}

            <div className="edit-section">

              <h2>
                Personal Information
              </h2>


              {/* NAME */}

              <div className="edit-form-group">

                <label htmlFor="name">
                  Full Name
                </label>

                <input
                  type="text"
                  id="name"
                  name="name"
                  value={
                    formData.name
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Enter your name"
                  required
                />

              </div>


              {/* EMAIL */}

              <div className="edit-form-group">

                <label>
                  Email Address
                </label>

                <input
                  type="email"
                  value={
                    JSON.parse(
                      localStorage.getItem(
                        "user"
                      )
                    )?.email || ""
                  }
                  disabled
                />

                <small>
                  Email cannot be changed.
                </small>

              </div>


              {/* PHONE */}

              <div className="edit-form-group">

                <label htmlFor="phone">
                  Phone Number
                </label>

                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={
                    formData.phone
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="10 digit phone number"
                  maxLength="10"
                />

              </div>

            </div>


            {/* =========================
                ADDRESS
            ========================= */}

            <div className="edit-section">

              <h2>
                📍 Address
              </h2>


              {/* ADDRESS FULL NAME */}

              <div className="edit-form-group">

                <label>
                  Full Name
                </label>

                <input
                  type="text"
                  name="fullName"
                  value={
                    formData.address
                      .fullName
                  }
                  onChange={
                    handleAddressChange
                  }
                  placeholder="Name for delivery"
                />

              </div>


              {/* ADDRESS */}

              <div className="edit-form-group">

                <label>
                  Address
                </label>

                <textarea
                  name="address"
                  rows="3"
                  value={
                    formData.address
                      .address
                  }
                  onChange={
                    handleAddressChange
                  }
                  placeholder="House number, street, area"
                />

              </div>


              {/* CITY + POSTAL CODE */}

              <div className="edit-row">

                <div className="edit-form-group">

                  <label>
                    City
                  </label>

                  <input
                    type="text"
                    name="city"
                    value={
                      formData.address
                        .city
                    }
                    onChange={
                      handleAddressChange
                    }
                    placeholder="City"
                  />

                </div>



                <div className="edit-form-group">

                  <label>
                    Postal Code
                  </label>

                  <input
                    type="text"
                    name="postalCode"
                    value={
                      formData.address
                        .postalCode
                    }
                    onChange={
                      handleAddressChange
                    }
                    placeholder="Postal code"
                    maxLength="6"
                  />

                </div>

              </div>

              <div className="edit-row">

                <div className="edit-form-group">

                  <label>
                    state
                  </label>

                  <input
                    type="text"
                    name="state"
                    value={
                      formData.address
                        .state
                    }
                    onChange={
                      handleAddressChange
                    }
                    placeholder="state"
                  />

                </div>
                


                

              </div>


              {/* COUNTRY */}

              <div className="edit-form-group">

                <label>
                  Country
                </label>

                <input
                  type="text"
                  name="country"
                  value={
                    formData.address
                      .country
                  }
                  onChange={
                    handleAddressChange
                  }
                />

              </div>

            </div>


            {/* =========================
                BUTTONS
            ========================= */}

            <div className="edit-buttons">

              <Link
                to="/profile"
                className="cancel-button"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="save-profile-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : "Save Changes"}
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  );
}

export default ProfileEdit;