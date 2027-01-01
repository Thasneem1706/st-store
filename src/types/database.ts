/**
 * Database types for supabase-js, matching supabase/schema.sql.
 *
 * Written in the same shape that `supabase gen types typescript` produces.
 * Once your Supabase project exists you can regenerate this file with:
 *   npx supabase gen types typescript --project-id <your-project-id> > src/types/database.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          role: "customer" | "admin";
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: "customer" | "admin";
          created_at?: string;
        };
        Update: {
          full_name?: string | null;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string;
          image_path: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string;
          image_path?: string | null;
          sort_order?: number;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string;
          image_path?: string | null;
          sort_order?: number;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          category_id: string;
          name: string;
          slug: string;
          description: string;
          price_fils: number;
          images: string[];
          is_active: boolean;
          colour_name: string | null;
          colour_hex: string | null;
          style_group: string | null;
          is_featured: boolean;
          fit_notes: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          category_id: string;
          name: string;
          slug: string;
          description?: string;
          price_fils: number;
          images?: string[];
          is_active?: boolean;
          colour_name?: string | null;
          colour_hex?: string | null;
          style_group?: string | null;
          is_featured?: boolean;
          fit_notes?: string;
        };
        Update: {
          category_id?: string;
          name?: string;
          slug?: string;
          description?: string;
          price_fils?: number;
          images?: string[];
          is_active?: boolean;
          colour_name?: string | null;
          colour_hex?: string | null;
          style_group?: string | null;
          is_featured?: boolean;
          fit_notes?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      product_sizes: {
        Row: {
          id: string;
          product_id: string;
          size: number;
          stock: number;
        };
        Insert: {
          id?: string;
          product_id: string;
          size: number;
          stock?: number;
        };
        Update: {
          size?: number;
          stock?: number;
        };
        Relationships: [
          {
            foreignKeyName: "product_sizes_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          status: OrderStatus;
          total_fils: number;
          currency: string;
          email: string;
          shipping_name: string | null;
          shipping_address: Json | null;
          stripe_session_id: string | null;
          stripe_payment_intent_id: string | null;
          needs_review: boolean;
          paid_at: string | null;
          email_sent_at: string | null;
          order_number: number;
          phone: string | null;
          address_line: string | null;
          area: string | null;
          emirate: Emirate | null;
          delivery_method: DeliveryMethod;
          delivery_fee_fils: number;
          subtotal_fils: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          status?: OrderStatus;
          total_fils: number;
          currency?: string;
          email: string;
          stripe_session_id?: string | null;
          shipping_name?: string | null;
          phone?: string | null;
          address_line?: string | null;
          area?: string | null;
          emirate?: Emirate | null;
          delivery_method?: DeliveryMethod;
          delivery_fee_fils?: number;
          subtotal_fils?: number | null;
        };
        Update: {
          status?: OrderStatus;
          stripe_session_id?: string | null;
          email_sent_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "orders_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_size_id: string | null;
          product_name: string;
          size: number;
          unit_price_fils: number;
          quantity: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          product_size_id?: string | null;
          product_name: string;
          size: number;
          unit_price_fils: number;
          quantity: number;
        };
        Update: Record<string, never>;
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_size_id_fkey";
            columns: ["product_size_id"];
            isOneToOne: false;
            referencedRelation: "product_sizes";
            referencedColumns: ["id"];
          },
        ];
      };
      favourites: {
        Row: { user_id: string; product_id: string; created_at: string };
        Insert: { user_id: string; product_id: string };
        Update: Record<string, never>;
        Relationships: [
          {
            foreignKeyName: "favourites_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      addresses: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          phone: string;
          address_line: string;
          area: string;
          emirate: Emirate;
          is_default: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name: string;
          phone: string;
          address_line: string;
          area: string;
          emirate: Emirate;
          is_default?: boolean;
        };
        Update: {
          full_name?: string;
          phone?: string;
          address_line?: string;
          area?: string;
          emirate?: Emirate;
          is_default?: boolean;
        };
        Relationships: [];
      };
      site_content: {
        Row: { key: SiteContentKey; image_path: string; alt: string; updated_at: string };
        Insert: { key: SiteContentKey; image_path: string; alt?: string };
        Update: { image_path?: string; alt?: string; updated_at?: string };
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: { email: string; created_at: string };
        Insert: { email: string };
        Update: Record<string, never>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      mark_order_paid: {
        Args: {
          p_order_id: string;
          p_session_id: string;
          p_payment_intent_id: string;
          p_shipping_name: string;
          p_shipping_address: Json;
        };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export const EMIRATES = [
  "Abu Dhabi",
  "Dubai",
  "Sharjah",
  "Ajman",
  "Umm Al Quwain",
  "Ras Al Khaimah",
  "Fujairah",
] as const;
export type Emirate = (typeof EMIRATES)[number];
export type DeliveryMethod = "standard" | "express";
export type SiteContentKey = "hero" | "loafer_edit" | "login";

export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

/** Shortcut: the Row type of a table, e.g. Tables<"products">. */
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
