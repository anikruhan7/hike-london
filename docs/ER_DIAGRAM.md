# Easy Manager — Entity Relationship Diagram (ER Diagram)

This diagram illustrates the relational database schema managed by **Prisma ORM** inside `api/prisma/schema.prisma`.

```mermaid
erDiagram
    PricingPlan ||--o{ DemoRequest : "selected_in"
    Solution ||--o{ DemoRequest : "inquired_about"
    Industry ||--o{ Testimonial : "represents"
    BlogPost ||--o{ BlogTag : "categorized_by"
    Store ||--o{ Product : "stocks"
    Product ||--o{ PosTransactionItem : "sold_in"
    PosTransaction ||--|{ PosTransactionItem : "contains"
    Store ||--o{ PosTransaction : "processes"

    PricingPlan {
        string id PK
        string slug UK
        string name
        string subtitle
        int monthlyPrice
        int annualPrice
        string currency
        boolean isPopular
        string ctaLabel
        string featuresJson
        int sortOrder
    }

    Solution {
        string id PK
        string slug UK
        string title
        string tagline
        string summary
        string iconName
        string highlightsJson
        string metricsJson
        int sortOrder
    }

    Industry {
        string id PK
        string slug UK
        string title
        string tagline
        string summary
        string iconName
        string painPointsJson
        string capabilitiesJson
        int sortOrder
    }

    DemoRequest {
        string id PK
        string fullName
        string workEmail
        string companyName
        string phone
        string storeCount
        string interest
        string notes
        string source
        string status
        string pricingPlanId FK
        string solutionId FK
        datetime createdAt
    }

    BlogPost {
        string id PK
        string slug UK
        string title
        string excerpt
        string content
        string coverVariant
        string authorName
        string authorRole
        int readTimeMin
        datetime publishedAt
    }

    BlogTag {
        string id PK
        string label
        string postId FK
    }

    Testimonial {
        string id PK
        string companyName
        string companyTag
        string quote
        string authorName
        string authorRole
        boolean featured
        string industryId FK
    }

    Partner {
        string id PK
        string name UK
        string category
        string description
        string badgeText
        boolean featured
    }

    Store {
        string id PK
        string code UK
        string name
        string city
        int registersCount
    }

    Product {
        string id PK
        string sku UK
        string name
        string category
        float price
        int stockOnHand
        int stockAllocated
        int loyaltyPoints
        string status
        string channelsJson
        string storeId FK
    }

    PosTransaction {
        string id PK
        string receiptNo UK
        float subtotal
        float discount
        float total
        int pointsEarned
        string paymentMethod
        string storeId FK
        datetime createdAt
    }

    PosTransactionItem {
        string id PK
        int quantity
        float unitPrice
        string transactionId FK
        string productId FK
    }
```

## Database Notes
- **ORM:** Prisma ORM (`api/prisma/schema.prisma`)
- **Database Engine:** PostgreSQL (`easy_manager_db` on `localhost:5432`, user `postgres`)
- **Connection Config:** `DATABASE_URL` in `api/.env`
