import { useEffect, useState } from "react"
import {
  getBookmarks,
  saveBookmarks,
  type Bookmark
} from "~src/config/defaults"



export default function BookmarksGrid() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [showEditPopup, setShowEditPopup] = useState(false)
  const [editingBookmarks, setEditingBookmarks] = useState<Bookmark[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState({ name: "", url: "" })

  // Initialize bookmarks from centralized config
  useEffect(() => {
    setBookmarks(getBookmarks())
  }, [])

  const updateBookmarks = (newBookmarks: Bookmark[]) => {
    setBookmarks(newBookmarks)
    saveBookmarks(newBookmarks)
  }

  const openEditPopup = () => {
    setEditingBookmarks([...bookmarks])
    setShowEditPopup(true)
  }

  const closeEditPopup = () => {
    setShowEditPopup(false)
    setEditingId(null)
    setEditForm({ name: "", url: "" })
  }

  const saveAllBookmarks = () => {
    updateBookmarks(editingBookmarks)
    closeEditPopup()
  }

  const startEditInPopup = (bookmark: Bookmark) => {
    setEditingId(bookmark.id)
    setEditForm({ name: bookmark.name, url: bookmark.url })
  }

  const saveEditInPopup = () => {
    if (!editForm.name.trim() || !editForm.url.trim()) return

    const updatedBookmarks = editingBookmarks.map((bookmark) =>
      bookmark.id === editingId
        ? { ...bookmark, name: editForm.name, url: editForm.url }
        : bookmark
    )
    setEditingBookmarks(updatedBookmarks)
    setEditingId(null)
    setEditForm({ name: "", url: "" })
  }

  const cancelEditInPopup = () => {
    setEditingId(null)
    setEditForm({ name: "", url: "" })
  }

  const addNewBookmark = () => {
    if (editingBookmarks.length >= 10) return
    
    const newId = Math.max(...editingBookmarks.map(b => b.id), 0) + 1
    const newBookmark: Bookmark = {
      id: newId,
      name: "New Bookmark",
      url: "https://example.com"
    }
    setEditingBookmarks([...editingBookmarks, newBookmark])
    setEditingId(newId)
    setEditForm({ name: newBookmark.name, url: newBookmark.url })
  }

  const deleteBookmark = (id: number) => {
    setEditingBookmarks(editingBookmarks.filter(bookmark => bookmark.id !== id))
    if (editingId === id) {
      setEditingId(null)
      setEditForm({ name: "", url: "" })
    }
  }

  const openBookmark = (url: string) => {
    window.open(url, "_blank")
  }

  const getFaviconUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
    } catch {
      return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2'%3E%3Cpath d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/%3E%3Cpath d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/%3E%3C/svg%3E"
    }
  }

  return (
    <>
      <div
        className="bookmarks-grid"
        onMouseEnter={(e) => {
          const editBtn = e.currentTarget.querySelector('.bookmarks-edit-btn') as HTMLElement
          if (editBtn) editBtn.style.opacity = "1"
        }}
        onMouseLeave={(e) => {
          const editBtn = e.currentTarget.querySelector('.bookmarks-edit-btn') as HTMLElement
          if (editBtn) editBtn.style.opacity = "0"
        }}>
        {bookmarks.map((bookmark) => (
          <div
            key={bookmark.id}
            className="bookmark-item">
            <div
              className="bookmark-icon"
              onClick={() => openBookmark(bookmark.url)}>
              <img
                src={getFaviconUrl(bookmark.url)}
                alt={bookmark.name}
                onError={(e) => {
                  e.currentTarget.src =
                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='1.5'%3E%3Cpath d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/%3E%3Cpath d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/%3E%3C/svg%3E"
                }}
              />
            </div>
            <span className="bookmark-name">
              {bookmark.name}
            </span>
          </div>
        ))}
        
        {/* Hover-only edit button */}
        <button
          className="bookmarks-edit-btn"
          onClick={openEditPopup}
          title="Edit Bookmarks"
        >
          <svg 
            width="12" 
            height="12" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="white" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
        </button>
      </div>

      {/* Edit Popup Modal */}
      {showEditPopup && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            backdropFilter: "blur(8px)"
          }}>
          <div
            style={{
              backgroundColor: "#1a1a2e",
              borderRadius: "16px",
              padding: "32px",
              maxWidth: "600px",
              width: "90%",
              maxHeight: "80vh",
              overflow: "auto",
              boxShadow: "0 16px 48px rgba(0, 0, 0, 0.6)",
              border: "1px solid #2d3748"
            }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px"
              }}>
              <h2
                style={{
                  margin: 0,
                  color: "#f8f9fa",
                  fontSize: "1.5rem",
                  fontWeight: "600"
                }}>
                Edit Bookmarks
              </h2>
              <button
                onClick={closeEditPopup}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#adb5bd",
                  padding: "0",
                  width: "32px",
                  height: "32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  transition: "all 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#2d3748"
                  e.currentTarget.style.color = "#f8f9fa"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent"
                  e.currentTarget.style.color = "#adb5bd"
                }}>
                ×
              </button>
            </div>

            {/* Add New Bookmark Button */}
            <div style={{ marginBottom: "20px", textAlign: "center" }}>
              <button
                onClick={addNewBookmark}
                disabled={editingBookmarks.length >= 10}
                style={{
                  padding: "12px 20px",
                  backgroundColor: editingBookmarks.length >= 10 ? "#6c757d" : "#37b24d",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: editingBookmarks.length >= 10 ? "not-allowed" : "pointer",
                  fontSize: "14px",
                  fontWeight: "500",
                  transition: "background-color 0.2s ease",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  margin: "0 auto"
                }}
                onMouseEnter={(e) => {
                  if (editingBookmarks.length < 10) {
                    e.currentTarget.style.backgroundColor = "#2f9e44"
                  }
                }}
                onMouseLeave={(e) => {
                  if (editingBookmarks.length < 10) {
                    e.currentTarget.style.backgroundColor = "#37b24d"
                  }
                }}
              >
                <svg 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add New Bookmark ({editingBookmarks.length}/10)
              </button>
            </div>

            <div style={{ marginBottom: "20px" }}>
              {editingBookmarks.map((bookmark) => (
                <div
                  key={bookmark.id}
                  style={{
                    border: "1px solid #2d3748",
                    borderRadius: "12px",
                    padding: "20px",
                    marginBottom: "16px",
                    backgroundColor: "#16213e"
                  }}>
                  {editingId === bookmark.id ? (
                    <div>
                      <div style={{ marginBottom: "12px" }}>
                        <label
                          style={{
                            display: "block",
                            marginBottom: "6px",
                            fontSize: "13px",
                            fontWeight: "500",
                            color: "#adb5bd"
                          }}>
                          Name
                        </label>
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm({ ...editForm, name: e.target.value })
                          }
                          style={{
                            width: "100%",
                            padding: "12px",
                            border: "1px solid #4a5568",
                            borderRadius: "8px",
                            fontSize: "14px",
                            backgroundColor: "#0f0f23",
                            color: "#f8f9fa",
                            boxSizing: "border-box",
                            transition: "border-color 0.2s ease"
                          }}
                          onFocus={(e) => {
                            e.currentTarget.style.borderColor = "#4c6ef5"
                            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(76, 110, 245, 0.1)"
                          }}
                          onBlur={(e) => {
                            e.currentTarget.style.borderColor = "#4a5568"
                            e.currentTarget.style.boxShadow = "none"
                          }}
                        />
                      </div>
                      <div style={{ marginBottom: "12px" }}>
                        <label
                          style={{
                            display: "block",
                            marginBottom: "6px",
                            fontSize: "13px",
                            fontWeight: "500",
                            color: "#adb5bd"
                          }}>
                          URL
                        </label>
                        <input
                          type="url"
                          value={editForm.url}
                          onChange={(e) =>
                            setEditForm({ ...editForm, url: e.target.value })
                          }
                          style={{
                            width: "100%",
                            padding: "12px",
                            border: "1px solid #4a5568",
                            borderRadius: "8px",
                            fontSize: "14px",
                            backgroundColor: "#0f0f23",
                            color: "#f8f9fa",
                            boxSizing: "border-box",
                            transition: "border-color 0.2s ease"
                          }}
                          onFocus={(e) => {
                            e.currentTarget.style.borderColor = "#4c6ef5"
                            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(76, 110, 245, 0.1)"
                          }}
                          onBlur={(e) => {
                            e.currentTarget.style.borderColor = "#4a5568"
                            e.currentTarget.style.boxShadow = "none"
                          }}
                        />
                      </div>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          onClick={saveEditInPopup}
                          style={{
                            padding: "8px 16px",
                            backgroundColor: "#37b24d",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontWeight: "500",
                            transition: "background-color 0.2s ease"
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#2f9e44"
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#37b24d"
                          }}>
                          Save
                        </button>
                        <button
                          onClick={cancelEditInPopup}
                          style={{
                            padding: "8px 16px",
                            backgroundColor: "#e03131",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontWeight: "500",
                            transition: "background-color 0.2s ease"
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#c92a2a"
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#e03131"
                          }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between"
                      }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          flex: 1
                        }}>
                        <img
                          src={getFaviconUrl(bookmark.url)}
                          alt={bookmark.name}
                          style={{
                            width: "32px",
                            height: "32px",
                            marginRight: "12px",
                            borderRadius: "4px"
                          }}
                          onError={(e) => {
                            e.currentTarget.src =
                              "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='1.5'%3E%3Cpath d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/%3E%3Cpath d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/%3E%3C/svg%3E"
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontWeight: "500",
                              color: "#f8f9fa",
                              marginBottom: "4px"
                            }}>
                            {bookmark.name}
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#adb5bd",
                              wordBreak: "break-all"
                            }}>
                            {bookmark.url}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "8px", marginLeft: "12px" }}>
                        <button
                          onClick={() => startEditInPopup(bookmark)}
                          style={{
                            padding: "8px 16px",
                            backgroundColor: "#fd7e14",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontWeight: "500",
                            transition: "background-color 0.2s ease"
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#e8590c"
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#fd7e14"
                          }}>
                          Edit
                        </button>
                        <button
                          onClick={() => deleteBookmark(bookmark.id)}
                          style={{
                            padding: "8px 12px",
                            backgroundColor: "#e03131",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontWeight: "500",
                            transition: "background-color 0.2s ease",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#c92a2a"
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#e03131"
                          }}
                          title="Delete Bookmark">
                          <svg 
                            width="14" 
                            height="14" 
                            viewBox="0 0 24 24" 
                            fill="none" 
                            stroke="currentColor" 
                            strokeWidth="2"
                          >
                            <polyline points="3,6 5,6 21,6" />
                            <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2" />
                            <line x1="10" y1="11" x2="10" y2="17" />
                            <line x1="14" y1="11" x2="14" y2="17" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
                paddingTop: "20px",
                borderTop: "1px solid #2d3748"
              }}>
              <button
                onClick={closeEditPopup}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#495057",
                  color: "#f8f9fa",
                  border: "1px solid #6c757d",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "500",
                  transition: "background-color 0.2s ease"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#6c757d"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#495057"
                }}>
                Cancel
              </button>
              <button
                onClick={saveAllBookmarks}
                style={{
                  padding: "10px 20px",
                  backgroundColor: "#4c6ef5",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: "500",
                  transition: "all 0.2s ease",
                  boxShadow: "0 2px 8px rgba(76, 110, 245, 0.3)"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#364fc7"
                  e.currentTarget.style.transform = "translateY(-1px)"
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(76, 110, 245, 0.4)"
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#4c6ef5"
                  e.currentTarget.style.transform = "translateY(0)"
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(76, 110, 245, 0.3)"
                }}>
                Save All
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
