Initialising login role...
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      admin_settings: {
        Row: {
          description: string | null
          id: string
          setting_key: string
          setting_value: Json
          updated_at: string | null
        }
        Insert: {
          description?: string | null
          id?: string
          setting_key: string
          setting_value: Json
          updated_at?: string | null
        }
        Update: {
          description?: string | null
          id?: string
          setting_key?: string
          setting_value?: Json
          updated_at?: string | null
        }
        Relationships: []
      }
      background_jobs: {
        Row: {
          attempts: number
          completed_at: string | null
          created_at: string
          error_details: Json | null
          heartbeat_at: string | null
          id: string
          idempotency_key: string | null
          job_type: string
          last_error: string | null
          locked_by: string | null
          locked_until: string | null
          max_attempts: number
          payload: Json
          priority: number
          result: Json | null
          scheduled_at: string
          started_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          error_details?: Json | null
          heartbeat_at?: string | null
          id?: string
          idempotency_key?: string | null
          job_type: string
          last_error?: string | null
          locked_by?: string | null
          locked_until?: string | null
          max_attempts?: number
          payload?: Json
          priority?: number
          result?: Json | null
          scheduled_at?: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          completed_at?: string | null
          created_at?: string
          error_details?: Json | null
          heartbeat_at?: string | null
          id?: string
          idempotency_key?: string | null
          job_type?: string
          last_error?: string | null
          locked_by?: string | null
          locked_until?: string | null
          max_attempts?: number
          payload?: Json
          priority?: number
          result?: Json | null
          scheduled_at?: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      blocked_users: {
        Row: {
          block_reason: string
          block_type: string
          blocked_at: string | null
          blocked_by: string | null
          created_at: string | null
          id: string
          notes: string | null
          phone_number: string | null
          unblock_at: string | null
          user_id: string | null
        }
        Insert: {
          block_reason: string
          block_type: string
          blocked_at?: string | null
          blocked_by?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          phone_number?: string | null
          unblock_at?: string | null
          user_id?: string | null
        }
        Update: {
          block_reason?: string
          block_type?: string
          blocked_at?: string | null
          blocked_by?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          phone_number?: string | null
          unblock_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blocked_users_blocked_by_fkey"
            columns: ["blocked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocked_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      blog_metrics: {
        Row: {
          bounce_count: number | null
          created_at: string | null
          cta_click_count: number | null
          id: string
          post_id: string
          read_complete_count: number | null
          scroll_depth_samples: number | null
          scroll_depth_sum: number | null
          time_on_page_total: number | null
          updated_at: string | null
          view_count: number | null
        }
        Insert: {
          bounce_count?: number | null
          created_at?: string | null
          cta_click_count?: number | null
          id?: string
          post_id: string
          read_complete_count?: number | null
          scroll_depth_samples?: number | null
          scroll_depth_sum?: number | null
          time_on_page_total?: number | null
          updated_at?: string | null
          view_count?: number | null
        }
        Update: {
          bounce_count?: number | null
          created_at?: string | null
          cta_click_count?: number | null
          id?: string
          post_id?: string
          read_complete_count?: number | null
          scroll_depth_samples?: number | null
          scroll_depth_sum?: number | null
          time_on_page_total?: number | null
          updated_at?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_metrics_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          ai_metadata: Json | null
          category_id: string | null
          content: string
          content_type: string | null
          created_at: string | null
          day_of_week: number | null
          excerpt: string | null
          id: string
          is_published: boolean | null
          og_image_url: string | null
          published_at: string | null
          seo_description: string | null
          seo_score: number | null
          seo_title: string | null
          slug: string
          source: string | null
          source_saju_relevance: number | null
          source_trend_score: number | null
          target_entity: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          ai_metadata?: Json | null
          category_id?: string | null
          content: string
          content_type?: string | null
          created_at?: string | null
          day_of_week?: number | null
          excerpt?: string | null
          id?: string
          is_published?: boolean | null
          og_image_url?: string | null
          published_at?: string | null
          seo_description?: string | null
          seo_score?: number | null
          seo_title?: string | null
          slug: string
          source?: string | null
          source_saju_relevance?: number | null
          source_trend_score?: number | null
          target_entity?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          ai_metadata?: Json | null
          category_id?: string | null
          content?: string
          content_type?: string | null
          created_at?: string | null
          day_of_week?: number | null
          excerpt?: string | null
          id?: string
          is_published?: boolean | null
          og_image_url?: string | null
          published_at?: string | null
          seo_description?: string | null
          seo_score?: number | null
          seo_title?: string | null
          slug?: string
          source?: string | null
          source_saju_relevance?: number | null
          source_trend_score?: number | null
          target_entity?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_category_mappings: {
        Row: {
          brand_code: string | null
          brand_name: string
          category: string
          created_at: string | null
          id: string
          is_active: boolean | null
          updated_at: string | null
        }
        Insert: {
          brand_code?: string | null
          brand_name: string
          category: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Update: {
          brand_code?: string | null
          brand_name?: string
          category?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      brand_sync_logs: {
        Row: {
          brands_synced: number | null
          error_message: string | null
          id: string
          new_brands: number | null
          status: string
          sync_type: string
          synced_at: string | null
        }
        Insert: {
          brands_synced?: number | null
          error_message?: string | null
          id?: string
          new_brands?: number | null
          status: string
          sync_type: string
          synced_at?: string | null
        }
        Update: {
          brands_synced?: number | null
          error_message?: string | null
          id?: string
          new_brands?: number | null
          status?: string
          sync_type?: string
          synced_at?: string | null
        }
        Relationships: []
      }
      content_shop_products: {
        Row: {
          affiliate_url: string | null
          age_group: string | null
          category: string | null
          collected_at: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          expires_at: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_hot_deal: boolean | null
          ohaeng: string
          ohaeng_attributes: Json | null
          price: number
          product_id: string
          product_name: string
          season: string | null
          source: string | null
          trend_score: number | null
          updated_at: string | null
        }
        Insert: {
          affiliate_url?: string | null
          age_group?: string | null
          category?: string | null
          collected_at?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_hot_deal?: boolean | null
          ohaeng: string
          ohaeng_attributes?: Json | null
          price?: number
          product_id: string
          product_name: string
          season?: string | null
          source?: string | null
          trend_score?: number | null
          updated_at?: string | null
        }
        Update: {
          affiliate_url?: string | null
          age_group?: string | null
          category?: string | null
          collected_at?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          expires_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_hot_deal?: boolean | null
          ohaeng?: string
          ohaeng_attributes?: Json | null
          price?: number
          product_id?: string
          product_name?: string
          season?: string | null
          source?: string | null
          trend_score?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      custom_questions: {
        Row: {
          config: Json
          created_at: string | null
          id: string
          is_active: boolean | null
          is_required: boolean | null
          options: Json | null
          order_index: number | null
          question_text: string
          question_type: string | null
          updated_at: string | null
        }
        Insert: {
          config?: Json
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          options?: Json | null
          order_index?: number | null
          question_text: string
          question_type?: string | null
          updated_at?: string | null
        }
        Update: {
          config?: Json
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          options?: Json | null
          order_index?: number | null
          question_text?: string
          question_type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      customer_answers: {
        Row: {
          answer: string | null
          created_at: string | null
          customer_info_id: string | null
          id: string
          question_id: string | null
        }
        Insert: {
          answer?: string | null
          created_at?: string | null
          customer_info_id?: string | null
          id?: string
          question_id?: string | null
        }
        Update: {
          answer?: string | null
          created_at?: string | null
          customer_info_id?: string | null
          id?: string
          question_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_answers_customer_info_id_fkey"
            columns: ["customer_info_id"]
            isOneToOne: false
            referencedRelation: "customer_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "custom_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_info: {
        Row: {
          birth_date: string
          birth_time: string
          created_at: string | null
          gender: string | null
          id: string
          is_lunar: boolean | null
          name: string
          payment_id: string | null
          phone: string
          user_id: string | null
        }
        Insert: {
          birth_date: string
          birth_time: string
          created_at?: string | null
          gender?: string | null
          id?: string
          is_lunar?: boolean | null
          name: string
          payment_id?: string | null
          phone: string
          user_id?: string | null
        }
        Update: {
          birth_date?: string
          birth_time?: string
          created_at?: string | null
          gender?: string | null
          id?: string
          is_lunar?: boolean | null
          name?: string
          payment_id?: string | null
          phone?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_info_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_info_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      discount_tokens: {
        Row: {
          created_at: string | null
          description: string | null
          discount_amount: number
          discount_type: string
          expires_at: string
          id: string
          is_used: boolean | null
          metadata: Json | null
          min_purchase_amount: number | null
          referral_id: string | null
          token_type: string
          used_at: string | null
          used_payment_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          discount_amount: number
          discount_type?: string
          expires_at: string
          id?: string
          is_used?: boolean | null
          metadata?: Json | null
          min_purchase_amount?: number | null
          referral_id?: string | null
          token_type?: string
          used_at?: string | null
          used_payment_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          discount_amount?: number
          discount_type?: string
          expires_at?: string
          id?: string
          is_used?: boolean | null
          metadata?: Json | null
          min_purchase_amount?: number | null
          referral_id?: string | null
          token_type?: string
          used_at?: string | null
          used_payment_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "discount_tokens_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_tokens_used_payment_id_fkey"
            columns: ["used_payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "discount_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      external_reviews: {
        Row: {
          admin_comment: string | null
          auto_tier_id: string | null
          auto_tier_score: number | null
          blog_url: string
          content_extracted: string | null
          created_at: string | null
          id: string
          keyword_matched: string[] | null
          last_retry_at: string | null
          payback_amount: number | null
          payback_status: string | null
          report_id: string | null
          retry_count: number | null
          status: string | null
          tier_calculation: Json | null
          title_extracted: string | null
          user_id: string | null
          verified_at: string | null
        }
        Insert: {
          admin_comment?: string | null
          auto_tier_id?: string | null
          auto_tier_score?: number | null
          blog_url: string
          content_extracted?: string | null
          created_at?: string | null
          id?: string
          keyword_matched?: string[] | null
          last_retry_at?: string | null
          payback_amount?: number | null
          payback_status?: string | null
          report_id?: string | null
          retry_count?: number | null
          status?: string | null
          tier_calculation?: Json | null
          title_extracted?: string | null
          user_id?: string | null
          verified_at?: string | null
        }
        Update: {
          admin_comment?: string | null
          auto_tier_id?: string | null
          auto_tier_score?: number | null
          blog_url?: string
          content_extracted?: string | null
          created_at?: string | null
          id?: string
          keyword_matched?: string[] | null
          last_retry_at?: string | null
          payback_amount?: number | null
          payback_status?: string | null
          report_id?: string | null
          retry_count?: number | null
          status?: string | null
          tier_calculation?: Json | null
          title_extracted?: string | null
          user_id?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "external_reviews_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gifti_exchanges: {
        Row: {
          completed_at: string | null
          created_at: string | null
          error_message: string | null
          giftishow_response: Json | null
          goods_code: string
          goods_com_name: string | null
          goods_img_b: string | null
          goods_name: string
          id: string
          phone_number: string
          point_cost: number
          point_transaction_id: string | null
          status: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          error_message?: string | null
          giftishow_response?: Json | null
          goods_code: string
          goods_com_name?: string | null
          goods_img_b?: string | null
          goods_name: string
          id?: string
          phone_number: string
          point_cost: number
          point_transaction_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          error_message?: string | null
          giftishow_response?: Json | null
          goods_code?: string
          goods_com_name?: string | null
          goods_img_b?: string | null
          goods_name?: string
          id?: string
          phone_number?: string
          point_cost?: number
          point_transaction_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gifti_exchanges_point_transaction_id_fkey"
            columns: ["point_transaction_id"]
            isOneToOne: false
            referencedRelation: "point_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gifti_exchanges_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_insights: {
        Row: {
          category: string
          content: Json
          created_at: string | null
          embedding: string | null
          id: string
          keywords: string[] | null
          llm_novelty: string | null
          practical_rule: string | null
          source_book: string | null
          source_pages: number[] | null
          subcategory: string | null
          tier: number
          title: string
          updated_at: string | null
        }
        Insert: {
          category: string
          content: Json
          created_at?: string | null
          embedding?: string | null
          id: string
          keywords?: string[] | null
          llm_novelty?: string | null
          practical_rule?: string | null
          source_book?: string | null
          source_pages?: number[] | null
          subcategory?: string | null
          tier: number
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          content?: Json
          created_at?: string | null
          embedding?: string | null
          id?: string
          keywords?: string[] | null
          llm_novelty?: string | null
          practical_rule?: string | null
          source_book?: string | null
          source_pages?: number[] | null
          subcategory?: string | null
          tier?: number
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      landing_sections: {
        Row: {
          category_id: string | null
          content: Json
          created_at: string | null
          display_order: number
          id: string
          is_active: boolean | null
          is_editable: boolean | null
          section_description: string | null
          section_key: string
          section_title: string
          section_type: string
          updated_at: string | null
        }
        Insert: {
          category_id?: string | null
          content?: Json
          created_at?: string | null
          display_order?: number
          id?: string
          is_active?: boolean | null
          is_editable?: boolean | null
          section_description?: string | null
          section_key: string
          section_title: string
          section_type: string
          updated_at?: string | null
        }
        Update: {
          category_id?: string | null
          content?: Json
          created_at?: string | null
          display_order?: number
          id?: string
          is_active?: boolean | null
          is_editable?: boolean | null
          section_description?: string | null
          section_key?: string
          section_title?: string
          section_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "landing_sections_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      lifestyle_curations: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          id: string
          items: Json
          ohaeng: string
          updated_at: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          description?: string | null
          id?: string
          items: Json
          ohaeng: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          id?: string
          items?: Json
          ohaeng?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      next_auth_accounts: {
        Row: {
          access_token: string | null
          expires_at: number | null
          id: string
          id_token: string | null
          provider: string
          providerAccountId: string
          refresh_token: string | null
          scope: string | null
          session_state: string | null
          token_type: string | null
          type: string
          userId: string
        }
        Insert: {
          access_token?: string | null
          expires_at?: number | null
          id?: string
          id_token?: string | null
          provider: string
          providerAccountId: string
          refresh_token?: string | null
          scope?: string | null
          session_state?: string | null
          token_type?: string | null
          type: string
          userId: string
        }
        Update: {
          access_token?: string | null
          expires_at?: number | null
          id?: string
          id_token?: string | null
          provider?: string
          providerAccountId?: string
          refresh_token?: string | null
          scope?: string | null
          session_state?: string | null
          token_type?: string | null
          type?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "next_auth_accounts_userid_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "next_auth_users"
            referencedColumns: ["id"]
          },
        ]
      }
      next_auth_sessions: {
        Row: {
          expires: string
          id: string
          sessionToken: string
          userId: string
        }
        Insert: {
          expires: string
          id?: string
          sessionToken: string
          userId: string
        }
        Update: {
          expires?: string
          id?: string
          sessionToken?: string
          userId?: string
        }
        Relationships: [
          {
            foreignKeyName: "next_auth_sessions_userid_fkey"
            columns: ["userId"]
            isOneToOne: false
            referencedRelation: "next_auth_users"
            referencedColumns: ["id"]
          },
        ]
      }
      next_auth_users: {
        Row: {
          email: string | null
          emailVerified: string | null
          id: string
          image: string | null
          name: string | null
        }
        Insert: {
          email?: string | null
          emailVerified?: string | null
          id?: string
          image?: string | null
          name?: string | null
        }
        Update: {
          email?: string | null
          emailVerified?: string | null
          id?: string
          image?: string | null
          name?: string | null
        }
        Relationships: []
      }
      next_auth_verification_tokens: {
        Row: {
          expires: string
          identifier: string
          token: string
        }
        Insert: {
          expires: string
          identifier: string
          token: string
        }
        Update: {
          expires?: string
          identifier?: string
          token?: string
        }
        Relationships: []
      }
      notification_logs: {
        Row: {
          id: string
          message: string
          notification_type: string | null
          phone: string
          provider_response: Json | null
          report_id: string | null
          sent_at: string | null
          status: string | null
          user_id: string | null
        }
        Insert: {
          id?: string
          message: string
          notification_type?: string | null
          phone: string
          provider_response?: Json | null
          report_id?: string | null
          sent_at?: string | null
          status?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          message?: string
          notification_type?: string | null
          phone?: string
          provider_response?: Json | null
          report_id?: string | null
          sent_at?: string | null
          status?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_logs_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_templates: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          template_content: string
          template_name: string
          template_type: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          template_content: string
          template_name: string
          template_type?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          template_content?: string
          template_name?: string
          template_type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      payback_transactions: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string | null
          external_review_id: string | null
          id: string
          status: string | null
          transaction_type: string | null
          user_id: string | null
        }
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string | null
          external_review_id?: string | null
          id?: string
          status?: string | null
          transaction_type?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string | null
          external_review_id?: string | null
          id?: string
          status?: string | null
          transaction_type?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payback_transactions_external_review_id_fkey"
            columns: ["external_review_id"]
            isOneToOne: false
            referencedRelation: "external_reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payback_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          approved_at: string | null
          category_id: string | null
          created_at: string | null
          discount_token_id: string | null
          id: string
          order_id: string
          original_amount: number | null
          paid_at: string | null
          payment_key: string | null
          referral_discount: number | null
          referral_id: string | null
          status: string | null
          toss_response: Json | null
          user_id: string | null
        }
        Insert: {
          amount: number
          approved_at?: string | null
          category_id?: string | null
          created_at?: string | null
          discount_token_id?: string | null
          id?: string
          order_id: string
          original_amount?: number | null
          paid_at?: string | null
          payment_key?: string | null
          referral_discount?: number | null
          referral_id?: string | null
          status?: string | null
          toss_response?: Json | null
          user_id?: string | null
        }
        Update: {
          amount?: number
          approved_at?: string | null
          category_id?: string | null
          created_at?: string | null
          discount_token_id?: string | null
          id?: string
          order_id?: string
          original_amount?: number | null
          paid_at?: string | null
          payment_key?: string | null
          referral_discount?: number | null
          referral_id?: string | null
          status?: string | null
          toss_response?: Json | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_discount_token_id_fkey"
            columns: ["discount_token_id"]
            isOneToOne: false
            referencedRelation: "discount_tokens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      point_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string | null
          description: string | null
          id: string
          metadata: Json | null
          reference_id: string | null
          reference_type: string | null
          transaction_type: string
          user_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          reference_id?: string | null
          reference_type?: string | null
          transaction_type: string
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          reference_id?: string | null
          reference_type?: string | null
          transaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "point_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          created_at: string | null
          description: string | null
          discount_price: number | null
          display_order: number | null
          icon_url: string | null
          id: string
          is_active: boolean | null
          is_featured: boolean | null
          landing_content: Json | null
          name: string
          price: number | null
          section_type: string | null
          slug: string | null
          timer_duration_minutes: number | null
          updated_at: string | null
          year: number | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          discount_price?: number | null
          display_order?: number | null
          icon_url?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          landing_content?: Json | null
          name: string
          price?: number | null
          section_type?: string | null
          slug?: string | null
          timer_duration_minutes?: number | null
          updated_at?: string | null
          year?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          discount_price?: number | null
          display_order?: number | null
          icon_url?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          landing_content?: Json | null
          name?: string
          price?: number | null
          section_type?: string | null
          slug?: string | null
          timer_duration_minutes?: number | null
          updated_at?: string | null
          year?: number | null
        }
        Relationships: []
      }
      product_click_logs: {
        Row: {
          affiliate_url: string | null
          clicked_at: string | null
          device_type: string | null
          id: string
          ip_address: unknown
          ohaeng_match: string | null
          product_id: string
          product_name: string | null
          product_price: number | null
          session_id: string | null
          source: string
          source_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          affiliate_url?: string | null
          clicked_at?: string | null
          device_type?: string | null
          id?: string
          ip_address?: unknown
          ohaeng_match?: string | null
          product_id: string
          product_name?: string | null
          product_price?: number | null
          session_id?: string | null
          source: string
          source_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          affiliate_url?: string | null
          clicked_at?: string | null
          device_type?: string | null
          id?: string
          ip_address?: unknown
          ohaeng_match?: string | null
          product_id?: string
          product_name?: string | null
          product_price?: number | null
          session_id?: string | null
          source?: string
          source_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_click_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          deleted_at: string | null
          email: string | null
          id: string
          name: string | null
          notification_kakao: boolean | null
          notification_sms: boolean | null
          phone: string | null
          point_balance: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          deleted_at?: string | null
          email?: string | null
          id: string
          name?: string | null
          notification_kakao?: boolean | null
          notification_sms?: boolean | null
          phone?: string | null
          point_balance?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          deleted_at?: string | null
          email?: string | null
          id?: string
          name?: string | null
          notification_kakao?: boolean | null
          notification_sms?: boolean | null
          phone?: string | null
          point_balance?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      promotion_popups: {
        Row: {
          banner_content: Json | null
          banner_type: string | null
          created_at: string | null
          display_order: number | null
          end_date: string | null
          id: string
          image_url: string
          is_active: boolean | null
          link_target: string | null
          link_url: string | null
          show_today_close: boolean | null
          start_date: string | null
          storage_path: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          banner_content?: Json | null
          banner_type?: string | null
          created_at?: string | null
          display_order?: number | null
          end_date?: string | null
          id?: string
          image_url: string
          is_active?: boolean | null
          link_target?: string | null
          link_url?: string | null
          show_today_close?: boolean | null
          start_date?: string | null
          storage_path?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          banner_content?: Json | null
          banner_type?: string | null
          created_at?: string | null
          display_order?: number | null
          end_date?: string | null
          id?: string
          image_url?: string
          is_active?: boolean | null
          link_target?: string | null
          link_url?: string | null
          show_today_close?: boolean | null
          start_date?: string | null
          storage_path?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      question_point_settings: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          points_amount: number
          question_category: string | null
          setting_type: string
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          points_amount?: number
          question_category?: string | null
          setting_type: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          points_amount?: number
          question_category?: string | null
          setting_type?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "question_point_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      question_statistics: {
        Row: {
          calculated_at: string | null
          confidence: number | null
          day_master: string | null
          hypothesis_type: string | null
          id: string
          model_version: string
          question_category: string
          response_distribution: Json
          sample_size: number
          updated_at: string | null
        }
        Insert: {
          calculated_at?: string | null
          confidence?: number | null
          day_master?: string | null
          hypothesis_type?: string | null
          id?: string
          model_version?: string
          question_category: string
          response_distribution?: Json
          sample_size?: number
          updated_at?: string | null
        }
        Update: {
          calculated_at?: string | null
          confidence?: number | null
          day_master?: string | null
          hypothesis_type?: string | null
          id?: string
          model_version?: string
          question_category?: string
          response_distribution?: Json
          sample_size?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      referrals: {
        Row: {
          activated_at: string | null
          completed_at: string | null
          created_at: string | null
          discount_amount_applied: number | null
          expires_at: string | null
          first_purchase_id: string | null
          id: string
          inviter_point_tx_id: string | null
          inviter_points_granted: number | null
          referee_id: string | null
          referral_code: string
          referrer_id: string
          status: string
        }
        Insert: {
          activated_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          discount_amount_applied?: number | null
          expires_at?: string | null
          first_purchase_id?: string | null
          id?: string
          inviter_point_tx_id?: string | null
          inviter_points_granted?: number | null
          referee_id?: string | null
          referral_code: string
          referrer_id: string
          status?: string
        }
        Update: {
          activated_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          discount_amount_applied?: number | null
          expires_at?: string | null
          first_purchase_id?: string | null
          id?: string
          inviter_point_tx_id?: string | null
          inviter_points_granted?: number | null
          referee_id?: string | null
          referral_code?: string
          referrer_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_first_purchase_id_fkey"
            columns: ["first_purchase_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_inviter_point_tx_id_fkey"
            columns: ["inviter_point_tx_id"]
            isOneToOne: false
            referencedRelation: "point_transactions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referee_id_fkey"
            columns: ["referee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_id_fkey"
            columns: ["referrer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      report_interactive_questions: {
        Row: {
          answer_type: string
          applicable_products: Json | null
          context_template: string | null
          created_at: string | null
          display_conditions: Json | null
          display_order: number | null
          dynamic_generation: Json | null
          id: string
          is_active: boolean | null
          options_template: Json | null
          question_category: string
          question_template: string
          report_section: string | null
          updated_at: string | null
        }
        Insert: {
          answer_type?: string
          applicable_products?: Json | null
          context_template?: string | null
          created_at?: string | null
          display_conditions?: Json | null
          display_order?: number | null
          dynamic_generation?: Json | null
          id?: string
          is_active?: boolean | null
          options_template?: Json | null
          question_category: string
          question_template: string
          report_section?: string | null
          updated_at?: string | null
        }
        Update: {
          answer_type?: string
          applicable_products?: Json | null
          context_template?: string | null
          created_at?: string | null
          display_conditions?: Json | null
          display_order?: number | null
          dynamic_generation?: Json | null
          id?: string
          is_active?: boolean | null
          options_template?: Json | null
          question_category?: string
          question_template?: string
          report_section?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      report_sections: {
        Row: {
          category_id: string | null
          content: string
          created_at: string | null
          id: string
          order_index: number | null
          report_id: string | null
          title: string
        }
        Insert: {
          category_id?: string | null
          content: string
          created_at?: string | null
          id?: string
          order_index?: number | null
          report_id?: string | null
          title: string
        }
        Update: {
          category_id?: string | null
          content?: string
          created_at?: string | null
          id?: string
          order_index?: number | null
          report_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_sections_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_sections_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          category_id: string | null
          completed_at: string | null
          content: Json | null
          created_at: string | null
          customer_info_id: string | null
          error_message: string | null
          id: string
          last_error: string | null
          payment_id: string | null
          processing_started_at: string | null
          retry_count: number | null
          saju_data: Json | null
          status: string | null
          topic_recommendations: Json | null
          updated_at: string | null
          user_id: string | null
          view_expiry_date: string | null
        }
        Insert: {
          category_id?: string | null
          completed_at?: string | null
          content?: Json | null
          created_at?: string | null
          customer_info_id?: string | null
          error_message?: string | null
          id?: string
          last_error?: string | null
          payment_id?: string | null
          processing_started_at?: string | null
          retry_count?: number | null
          saju_data?: Json | null
          status?: string | null
          topic_recommendations?: Json | null
          updated_at?: string | null
          user_id?: string | null
          view_expiry_date?: string | null
        }
        Update: {
          category_id?: string | null
          completed_at?: string | null
          content?: Json | null
          created_at?: string | null
          customer_info_id?: string | null
          error_message?: string | null
          id?: string
          last_error?: string | null
          payment_id?: string | null
          processing_started_at?: string | null
          retry_count?: number | null
          saju_data?: Json | null
          status?: string | null
          topic_recommendations?: Json | null
          updated_at?: string | null
          user_id?: string | null
          view_expiry_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_customer_info_id_fkey"
            columns: ["customer_info_id"]
            isOneToOne: false
            referencedRelation: "customer_info"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      review_keyword_rules: {
        Row: {
          condition: string
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          keywords: string[]
          min_count: number | null
          rule_id: string
          rule_name: string
          score_weight: number | null
          target: string
          updated_at: string | null
        }
        Insert: {
          condition: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          keywords?: string[]
          min_count?: number | null
          rule_id: string
          rule_name: string
          score_weight?: number | null
          target: string
          updated_at?: string | null
        }
        Update: {
          condition?: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          keywords?: string[]
          min_count?: number | null
          rule_id?: string
          rule_name?: string
          score_weight?: number | null
          target?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string
          is_public: boolean | null
          rating: number | null
          report_id: string | null
          user_id: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string
          is_public?: boolean | null
          rating?: number | null
          report_id?: string | null
          user_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string
          is_public?: boolean | null
          rating?: number | null
          report_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saju_cases: {
        Row: {
          analysis_points: string[] | null
          author_judgment: Json | null
          created_at: string | null
          daeun: Json | null
          daeun_direction: string | null
          embedding: string | null
          events: string[] | null
          gender: string | null
          id: string
          raw_text: string | null
          saju: Json
          tags: string[] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          analysis_points?: string[] | null
          author_judgment?: Json | null
          created_at?: string | null
          daeun?: Json | null
          daeun_direction?: string | null
          embedding?: string | null
          events?: string[] | null
          gender?: string | null
          id: string
          raw_text?: string | null
          saju: Json
          tags?: string[] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          analysis_points?: string[] | null
          author_judgment?: Json | null
          created_at?: string | null
          daeun?: Json | null
          daeun_direction?: string | null
          embedding?: string | null
          events?: string[] | null
          gender?: string | null
          id?: string
          raw_text?: string | null
          saju?: Json
          tags?: string[] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      suspicious_activities: {
        Row: {
          action_taken: string | null
          activity_type: string
          created_at: string | null
          description: string
          id: string
          metadata: Json | null
          reviewed_at: string | null
          reviewed_by: string | null
          severity: string
          status: string
          user_id: string | null
        }
        Insert: {
          action_taken?: string | null
          activity_type: string
          created_at?: string | null
          description: string
          id?: string
          metadata?: Json | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          status?: string
          user_id?: string | null
        }
        Update: {
          action_taken?: string | null
          activity_type?: string
          created_at?: string | null
          description?: string
          id?: string
          metadata?: Json | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suspicious_activities_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suspicious_activities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_question_responses: {
        Row: {
          ai_analysis: Json | null
          created_at: string | null
          generated_question_text: string | null
          hypothesis_matched: boolean | null
          id: string
          points_granted: number | null
          question_id: string
          report_id: string | null
          response_metadata: Json | null
          response_text: string | null
          response_value: number | null
          user_id: string
          user_saju_snapshot: Json | null
        }
        Insert: {
          ai_analysis?: Json | null
          created_at?: string | null
          generated_question_text?: string | null
          hypothesis_matched?: boolean | null
          id?: string
          points_granted?: number | null
          question_id: string
          report_id?: string | null
          response_metadata?: Json | null
          response_text?: string | null
          response_value?: number | null
          user_id: string
          user_saju_snapshot?: Json | null
        }
        Update: {
          ai_analysis?: Json | null
          created_at?: string | null
          generated_question_text?: string | null
          hypothesis_matched?: boolean | null
          id?: string
          points_granted?: number | null
          question_id?: string
          report_id?: string | null
          response_metadata?: Json | null
          response_text?: string | null
          response_value?: number | null
          user_id?: string
          user_saju_snapshot?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "user_question_responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "report_interactive_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_question_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      product_click_daily_stats: {
        Row: {
          click_date: string | null
          source: string | null
          total_clicks: number | null
          unique_products: number | null
          unique_sessions: number | null
          unique_users: number | null
        }
        Relationships: []
      }
      product_click_product_stats: {
        Row: {
          last_clicked_at: string | null
          ohaeng_match: string | null
          product_id: string | null
          product_name: string | null
          total_clicks: number | null
          unique_users: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      anonymize_user_reviews: { Args: { user_id: string }; Returns: undefined }
      claim_next_job: {
        Args: {
          p_job_types: string[]
          p_lock_duration_seconds?: number
          p_worker_id: string
        }
        Returns: {
          attempts: number
          created_at: string
          id: string
          job_type: string
          max_attempts: number
          payload: Json
        }[]
      }
      complete_job: {
        Args: { p_job_id: string; p_result?: Json }
        Returns: boolean
      }
      deactivate_expired_products: { Args: never; Returns: number }
      enqueue_job: {
        Args: {
          p_idempotency_key?: string
          p_job_type: string
          p_max_attempts?: number
          p_payload?: Json
          p_priority?: number
          p_scheduled_at?: string
        }
        Returns: string
      }
      expire_discount_tokens: { Args: never; Returns: number }
      fail_job: {
        Args: {
          p_error_details?: Json
          p_error_message: string
          p_job_id: string
          p_should_retry?: boolean
        }
        Returns: boolean
      }
      generate_referral_code: { Args: never; Returns: string }
      get_dashboard_content_stats: { Args: never; Returns: Json }
      get_dashboard_core_stats: { Args: never; Returns: Json }
      get_dashboard_daily_stats: {
        Args: { days_count?: number }
        Returns: Json
      }
      get_job_stats: {
        Args: never
        Returns: {
          avg_processing_time_seconds: number
          completed_count: number
          failed_count: number
          job_type: string
          pending_count: number
          running_count: number
        }[]
      }
      get_lucky_shop_products: {
        Args: {
          p_age_group?: string
          p_limit?: number
          p_offset?: number
          p_ohaeng?: string
        }
        Returns: {
          affiliate_url: string
          age_group: string
          category: string
          description: string
          id: string
          image_url: string
          is_hot_deal: boolean
          ohaeng: string
          ohaeng_attributes: Json
          price: number
          product_id: string
          product_name: string
          season: string
          source: string
          trend_score: number
        }[]
      }
      get_rag_stats: {
        Args: never
        Returns: {
          embedded_count: number
          pending_count: number
          table_name: string
          total_count: number
        }[]
      }
      get_user_referral_stats: {
        Args: { p_user_id: string }
        Returns: {
          completed_referrals: number
          pending_referrals: number
          total_points_earned: number
          total_referrals: number
        }[]
      }
      increment_report_retry_count: {
        Args: { p_error_message: string; p_report_id: string }
        Returns: {
          id: string
          last_error: string
          retry_count: number
          status: string
        }[]
      }
      recover_stale_jobs: {
        Args: { p_stale_threshold_minutes?: number }
        Returns: number
      }
      search_knowledge_insights: {
        Args: {
          filter_category?: string
          filter_tier?: number
          match_count?: number
          match_threshold?: number
          query_embedding: string
        }
        Returns: {
          category: string
          content: Json
          id: string
          keywords: string[]
          practical_rule: string
          similarity: number
          tier: number
          title: string
        }[]
      }
      search_saju_cases: {
        Args: {
          filter_gender?: string
          filter_tags?: string[]
          match_count?: number
          match_threshold?: number
          query_embedding: string
        }
        Returns: {
          author_judgment: Json
          events: string[]
          gender: string
          id: string
          saju: Json
          similarity: number
          tags: string[]
          title: string
        }[]
      }
      search_similar_saju_cases: {
        Args: {
          match_count?: number
          match_threshold?: number
          query_embedding: string
          saju_tags: string[]
        }
        Returns: {
          author_judgment: Json
          combined_score: number
          events: string[]
          gender: string
          id: string
          saju: Json
          similarity: number
          tag_overlap: number
          tags: string[]
          title: string
        }[]
      }
      update_job_heartbeat: {
        Args: { p_extend_lock_seconds?: number; p_job_id: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
