# ER Diagram

```mermaid
erDiagram
    USER ||--o{ TASK : owns

    USER {
        ObjectId id
        string username
        string password
        date createdAt
        date updatedAt
    }

    TASK {
        ObjectId id
        string title
        string description
        string status
        ObjectId userId
        date createdAt
        date updatedAt
    }
```
