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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      access_bans: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          id: string
          kind: string
          lifted_at: string | null
          lifted_by: string | null
          reason: string
          value: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          lifted_at?: string | null
          lifted_by?: string | null
          reason: string
          value: string
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          lifted_at?: string | null
          lifted_by?: string | null
          reason?: string
          value?: string
        }
        Relationships: []
      }
      account_security_settings: {
        Row: {
          address_whitelisting_enabled: boolean
          anti_phishing_code_hash: string | null
          anti_phishing_code_hint: string | null
          created_at: string
          login_password_updated_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address_whitelisting_enabled?: boolean
          anti_phishing_code_hash?: string | null
          anti_phishing_code_hint?: string | null
          created_at?: string
          login_password_updated_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address_whitelisting_enabled?: boolean
          anti_phishing_code_hash?: string | null
          anti_phishing_code_hint?: string | null
          created_at?: string
          login_password_updated_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_audit_logs: {
        Row: {
          action: string
          actor_id: string
          actor_name: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          actor_name?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_user_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          actor_name?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_user_id?: string | null
        }
        Relationships: []
      }
      admin_user_notes: {
        Row: {
          author_id: string
          author_name: string | null
          body: string
          created_at: string
          id: string
          pinned: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_name?: string | null
          body: string
          created_at?: string
          id?: string
          pinned?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          author_id?: string
          author_name?: string | null
          body?: string
          created_at?: string
          id?: string
          pinned?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      agent_personas: {
        Row: {
          agent_role: string
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          label: string
          language: string
          presence: string
          signature: string | null
          staff_id: string
          updated_at: string
          user_id: string
          welcome_message: string | null
        }
        ComputedFields: never
        Insert: {
          agent_role: string
          avatar_url?: string | null
          created_at?: string
          full_name: string
          id?: string
          label: string
          language?: string
          presence?: string
          signature?: string | null
          staff_id: string
          updated_at?: string
          user_id: string
          welcome_message?: string | null
        }
        Update: {
          agent_role?: string
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          label?: string
          language?: string
          presence?: string
          signature?: string | null
          staff_id?: string
          updated_at?: string
          user_id?: string
          welcome_message?: string | null
        }
        Relationships: []
      }
      agent_profiles: {
        Row: {
          active_persona_id: string | null
          agent_role: string
          avatar_url: string | null
          created_at: string
          full_name: string
          language: string
          presence: string
          signature: string | null
          staff_id: string
          updated_at: string
          user_id: string
          welcome_message: string | null
        }
        ComputedFields: never
        Insert: {
          active_persona_id?: string | null
          agent_role?: string
          avatar_url?: string | null
          created_at?: string
          full_name: string
          language?: string
          presence?: string
          signature?: string | null
          staff_id: string
          updated_at?: string
          user_id: string
          welcome_message?: string | null
        }
        Update: {
          active_persona_id?: string | null
          agent_role?: string
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          language?: string
          presence?: string
          signature?: string | null
          staff_id?: string
          updated_at?: string
          user_id?: string
          welcome_message?: string | null
        }
        Relationships: []
      }
      announcements: {
        Row: {
          active: boolean
          body: string
          created_at: string
          created_by: string | null
          id: string
          severity: string
          target_user_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
          severity?: string
          target_user_id?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          severity?: string
          target_user_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      balance_correction_requests: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          kind: string
          mode: string
          reason: string
          requested_by: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency: string
          id?: string
          kind: string
          mode: string
          reason: string
          requested_by: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          kind?: string
          mode?: string
          reason?: string
          requested_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      broadcast_logs: {
        Row: {
          actor_id: string
          actor_name: string | null
          actor_staff_id: string | null
          audience: NonNullable<Json>
          audience_label: string
          body: string
          channels: string[]
          created_at: string
          delivered: number
          emergency: boolean
          failed: number
          id: string
          is_test: boolean
          recipients: number
          skipped_channels: string[]
          status: string
          template_key: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_name?: string | null
          actor_staff_id?: string | null
          audience?: NonNullable<Json>
          audience_label: string
          body: string
          channels?: string[]
          created_at?: string
          delivered?: number
          emergency?: boolean
          failed?: number
          id?: string
          is_test?: boolean
          recipients?: number
          skipped_channels?: string[]
          status?: string
          template_key?: string | null
          title: string
        }
        Update: {
          actor_id?: string
          actor_name?: string | null
          actor_staff_id?: string | null
          audience?: NonNullable<Json>
          audience_label?: string
          body?: string
          channels?: string[]
          created_at?: string
          delivered?: number
          emergency?: boolean
          failed?: number
          id?: string
          is_test?: boolean
          recipients?: number
          skipped_channels?: string[]
          status?: string
          template_key?: string | null
          title?: string
        }
        Relationships: []
      }
      careers_openings: {
        Row: {
          application_url: string
          business_group: string
          country: string
          created_at: string
          description: string
          duration: string
          employment_type: string
          featured: boolean
          id: string
          location: string
          published_at: string | null
          requirements: string
          status: string
          tags: string[]
          title: string
          updated_at: string
          work_mode: string
        }
        ComputedFields: never
        Insert: {
          application_url?: string
          business_group: string
          country: string
          created_at?: string
          description: string
          duration?: string
          employment_type?: string
          featured?: boolean
          id?: string
          location: string
          published_at?: string | null
          requirements?: string
          status?: string
          tags?: string[]
          title: string
          updated_at?: string
          work_mode?: string
        }
        Update: {
          application_url?: string
          business_group?: string
          country?: string
          created_at?: string
          description?: string
          duration?: string
          employment_type?: string
          featured?: boolean
          id?: string
          location?: string
          published_at?: string | null
          requirements?: string
          status?: string
          tags?: string[]
          title?: string
          updated_at?: string
          work_mode?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          badge_key: string
          badge_url: string | null
          category: string
          created_at: string
          document_url: string | null
          expiry_date: string | null
          id: string
          is_active: boolean
          issue_date: string | null
          issuer: string
          sort_order: number
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          badge_key?: string
          badge_url?: string | null
          category?: string
          created_at?: string
          document_url?: string | null
          expiry_date?: string | null
          id?: string
          is_active?: boolean
          issue_date?: string | null
          issuer?: string
          sort_order?: number
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          badge_key?: string
          badge_url?: string | null
          category?: string
          created_at?: string
          document_url?: string | null
          expiry_date?: string | null
          id?: string
          is_active?: boolean
          issue_date?: string | null
          issuer?: string
          sort_order?: number
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          attachment_name: string | null
          attachment_path: string | null
          attachment_type: string | null
          body: string
          created_at: string
          delivered_at: string | null
          hidden_from_customer_at: string | null
          hidden_from_staff_at: string | null
          id: string
          is_internal: boolean
          read_at: string | null
          sender_id: string
          sender_role: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_type?: string | null
          body: string
          created_at?: string
          delivered_at?: string | null
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          is_internal?: boolean
          read_at?: string | null
          sender_id: string
          sender_role?: string
          session_id: string
        }
        Update: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_type?: string | null
          body?: string
          created_at?: string
          delivered_at?: string | null
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          is_internal?: boolean
          read_at?: string | null
          sender_id?: string
          sender_role?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_ratings: {
        Row: {
          agent_id: string | null
          agent_name: string | null
          agent_role: string | null
          created_at: string
          feedback: string | null
          id: string
          session_id: string | null
          stars: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          agent_name?: string | null
          agent_role?: string | null
          created_at?: string
          feedback?: string | null
          id?: string
          session_id?: string | null
          stars: number
          user_id: string
        }
        Update: {
          agent_id?: string | null
          agent_name?: string | null
          agent_role?: string | null
          created_at?: string
          feedback?: string | null
          id?: string
          session_id?: string | null
          stars?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_ratings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_sessions: {
        Row: {
          active_agent_id: string | null
          agent_last_read_at: string
          assigned_manager_email: string | null
          bot_context: Json | null
          connected_at: string | null
          created_at: string
          department: string
          escalated_at: string | null
          handover_state: string | null
          hidden_from_customer_at: string | null
          hidden_from_staff_at: string | null
          id: string
          last_message_at: string
          priority: string
          status: string
          subject: string | null
          user_id: string
          user_last_read_at: string
        }
        ComputedFields: never
        Insert: {
          active_agent_id?: string | null
          agent_last_read_at?: string
          assigned_manager_email?: string | null
          bot_context?: Json | null
          connected_at?: string | null
          created_at?: string
          department?: string
          escalated_at?: string | null
          handover_state?: string | null
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          last_message_at?: string
          priority?: string
          status?: string
          subject?: string | null
          user_id: string
          user_last_read_at?: string
        }
        Update: {
          active_agent_id?: string | null
          agent_last_read_at?: string
          assigned_manager_email?: string | null
          bot_context?: Json | null
          connected_at?: string | null
          created_at?: string
          department?: string
          escalated_at?: string | null
          handover_state?: string | null
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          last_message_at?: string
          priority?: string
          status?: string
          subject?: string | null
          user_id?: string
          user_last_read_at?: string
        }
        Relationships: []
      }
      community_announcements: {
        Row: {
          body: string
          category: string
          created_at: string
          created_by: string | null
          id: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          category: string
          created_at?: string
          created_by?: string | null
          id?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      community_channels: {
        Row: {
          action_label: string
          channel_key: string
          created_at: string
          description: string
          display_name: string
          id: string
          invite_url: string | null
          member_count: number
          sort_order: number
          status: string
          updated_at: string
          updated_by: string | null
          vip_only: boolean
        }
        ComputedFields: never
        Insert: {
          action_label: string
          channel_key: string
          created_at?: string
          description: string
          display_name: string
          id?: string
          invite_url?: string | null
          member_count?: number
          sort_order?: number
          status?: string
          updated_at?: string
          updated_by?: string | null
          vip_only?: boolean
        }
        Update: {
          action_label?: string
          channel_key?: string
          created_at?: string
          description?: string
          display_name?: string
          id?: string
          invite_url?: string | null
          member_count?: number
          sort_order?: number
          status?: string
          updated_at?: string
          updated_by?: string | null
          vip_only?: boolean
        }
        Relationships: []
      }
      community_vip_requests: {
        Row: {
          created_at: string
          id: string
          request_note: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          request_note?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          request_note?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      compliance_alerts: {
        Row: {
          created_at: string
          id: string
          kind: string
          priority: string
          submission_id: string
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind?: string
          priority?: string
          submission_id: string
          user_id: string
          user_name: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          priority?: string
          submission_id?: string
          user_id?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "compliance_alerts_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "kyc_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compliance_alerts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_records: {
        Row: {
          analytics: boolean
          anon_id: string | null
          created_at: string
          essential: boolean
          functional: boolean
          id: string
          marketing: boolean
          policy_version: string
          source: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          analytics?: boolean
          anon_id?: string | null
          created_at?: string
          essential?: boolean
          functional?: boolean
          id?: string
          marketing?: boolean
          policy_version?: string
          source?: string
          user_id?: string | null
        }
        Update: {
          analytics?: boolean
          anon_id?: string | null
          created_at?: string
          essential?: boolean
          functional?: boolean
          id?: string
          marketing?: boolean
          policy_version?: string
          source?: string
          user_id?: string | null
        }
        Relationships: []
      }
      contracts: {
        Row: {
          currency: string
          direction: string
          display_symbol: string
          duration_seconds: number
          engine_version: string
          entry_price: number
          exit_price: number | null
          expires_at: string
          fee_paid: number
          id: string
          leverage: number
          opened_at: string
          outcome_override: Database["public"]["Enums"]["outcome_mode"]
          payout: number | null
          payout_pct: number
          protocol_fee_pct: number
          result: string | null
          settled_at: string | null
          stake: number
          status: string
          symbol: string
          tier_id: string | null
          tier_version: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          currency?: string
          direction: string
          display_symbol: string
          duration_seconds: number
          engine_version?: string
          entry_price: number
          exit_price?: number | null
          expires_at: string
          fee_paid?: number
          id?: string
          leverage?: number
          opened_at?: string
          outcome_override?: Database["public"]["Enums"]["outcome_mode"]
          payout?: number | null
          payout_pct: number
          protocol_fee_pct?: number
          result?: string | null
          settled_at?: string | null
          stake: number
          status?: string
          symbol: string
          tier_id?: string | null
          tier_version?: string | null
          user_id: string
        }
        Update: {
          currency?: string
          direction?: string
          display_symbol?: string
          duration_seconds?: number
          engine_version?: string
          entry_price?: number
          exit_price?: number | null
          expires_at?: string
          fee_paid?: number
          id?: string
          leverage?: number
          opened_at?: string
          outcome_override?: Database["public"]["Enums"]["outcome_mode"]
          payout?: number | null
          payout_pct?: number
          protocol_fee_pct?: number
          result?: string | null
          settled_at?: string | null
          stake?: number
          status?: string
          symbol?: string
          tier_id?: string | null
          tier_version?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contracts_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "scalping_tier_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      copy_leader_applications: {
        Row: {
          bio: string
          consent_at: string
          created_at: string
          public_name: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bio?: string
          consent_at?: string
          created_at?: string
          public_name: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string
          consent_at?: string
          created_at?: string
          public_name?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "copy_leader_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      credited_deposit_transfers: {
        Row: {
          coin: string
          credited_at: string
          deposit_id: string
          network: string
          transfer_id: string
        }
        ComputedFields: never
        Insert: {
          coin: string
          credited_at?: string
          deposit_id: string
          network: string
          transfer_id: string
        }
        Update: {
          coin?: string
          credited_at?: string
          deposit_id?: string
          network?: string
          transfer_id?: string
        }
        Relationships: []
      }
      deposit_addresses: {
        Row: {
          active: boolean
          address: string
          allocation_mode: string
          coin: string
          created_at: string
          id: string
          memo: string | null
          network: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address: string
          allocation_mode?: string
          coin: string
          created_at?: string
          id?: string
          memo?: string | null
          network: string
          status?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          address?: string
          allocation_mode?: string
          coin?: string
          created_at?: string
          id?: string
          memo?: string | null
          network?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      deposit_minimums: {
        Row: {
          coin: string
          id: string
          min_amount: number
          note: string | null
          updated_at: string
          updated_by: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          coin: string
          id?: string
          min_amount: number
          note?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id?: string | null
        }
        Update: {
          coin?: string
          id?: string
          min_amount?: number
          note?: string | null
          updated_at?: string
          updated_by?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      deposits: {
        Row: {
          admin_note: string | null
          amount: number
          coin: string
          created_at: string
          id: string
          network: string
          receipt_path: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["request_status"]
          tx_hash: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount: number
          coin: string
          created_at?: string
          id?: string
          network: string
          receipt_path?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          tx_hash?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          amount?: number
          coin?: string
          created_at?: string
          id?: string
          network?: string
          receipt_path?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          tx_hash?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      desk_performance_snapshots: {
        Row: {
          bucket_at: string
          captured_at: string
          id: string
          leader_id: string
          margin_30d: number
          max_drawdown_pct: number | null
          pnl_30d: number
          public_name: string
          sharpe: number | null
          sortino: number | null
          trades_30d: number
          volume_30d: number
        }
        ComputedFields: never
        Insert: {
          bucket_at: string
          captured_at?: string
          id?: string
          leader_id: string
          margin_30d: number
          max_drawdown_pct?: number | null
          pnl_30d: number
          public_name: string
          sharpe?: number | null
          sortino?: number | null
          trades_30d: number
          volume_30d: number
        }
        Update: {
          bucket_at?: string
          captured_at?: string
          id?: string
          leader_id?: string
          margin_30d?: number
          max_drawdown_pct?: number | null
          pnl_30d?: number
          public_name?: string
          sharpe?: number | null
          sortino?: number | null
          trades_30d?: number
          volume_30d?: number
        }
        Relationships: []
      }
      discovery_articles: {
        Row: {
          category: string
          created_by: string
          excerpt: string
          id: string
          published_at: string | null
          status: string
          tickers: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_by: string
          excerpt: string
          id?: string
          published_at?: string | null
          status?: string
          tickers?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_by?: string
          excerpt?: string
          id?: string
          published_at?: string | null
          status?: string
          tickers?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      discovery_moderation: {
        Row: {
          content_id: string
          content_kind: string
          id: string
          priority: number
          reason: string
          reviewed_by: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          content_kind: string
          id?: string
          priority?: number
          reason?: string
          reviewed_by: string
          status?: string
          updated_at?: string
        }
        Update: {
          content_id?: string
          content_kind?: string
          id?: string
          priority?: number
          reason?: string
          reviewed_by?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      execution_fills: {
        Row: {
          currency: string
          executed_at: string
          fee: number
          id: string
          leg: string
          observed_at: string
          price: number
          quantity: number
          source: string
          source_reference: string
          trade_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          currency: string
          executed_at?: string
          fee: number
          id?: string
          leg: string
          observed_at: string
          price: number
          quantity: number
          source: string
          source_reference: string
          trade_id: string
          user_id: string
        }
        Update: {
          currency?: string
          executed_at?: string
          fee?: number
          id?: string
          leg?: string
          observed_at?: string
          price?: number
          quantity?: number
          source?: string
          source_reference?: string
          trade_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "execution_fills_trade_id_fkey"
            columns: ["trade_id"]
            isOneToOne: false
            referencedRelation: "trade_settlements"
            referencedColumns: ["trade_id"]
          },
        ]
      }
      financial_review_approvals: {
        Row: {
          approver_id: string
          created_at: string
          request_id: string
          request_kind: string
        }
        ComputedFields: never
        Insert: {
          approver_id: string
          created_at?: string
          request_id: string
          request_kind: string
        }
        Update: {
          approver_id?: string
          created_at?: string
          request_id?: string
          request_kind?: string
        }
        Relationships: []
      }
      kyc_submissions: {
        Row: {
          address: string | null
          admin_note: string | null
          country: string
          created_at: string
          date_of_birth: string | null
          document_back_path: string | null
          document_expires_at: string | null
          document_number: string | null
          document_path: string | null
          document_type: string
          full_name: string
          id: string
          kyc_level_1_status: string
          kyc_level_2_status: string
          level2_admin_note: string | null
          level2_proof_issued_at: string | null
          level2_proof_path: string | null
          level2_proof_type: string | null
          level2_reviewed_at: string | null
          level2_reviewed_by: string | null
          level2_selfie_capture: Json | null
          level2_selfie_deleted_at: string | null
          level2_selfie_path: string | null
          level2_status: string
          level2_submitted_at: string | null
          level2_tax_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          selfie_capture: Json | null
          selfie_path: string | null
          status: Database["public"]["Enums"]["request_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admin_note?: string | null
          country: string
          created_at?: string
          date_of_birth?: string | null
          document_back_path?: string | null
          document_expires_at?: string | null
          document_number?: string | null
          document_path?: string | null
          document_type: string
          full_name: string
          id?: string
          kyc_level_1_status?: string
          kyc_level_2_status?: string
          level2_admin_note?: string | null
          level2_proof_issued_at?: string | null
          level2_proof_path?: string | null
          level2_proof_type?: string | null
          level2_reviewed_at?: string | null
          level2_reviewed_by?: string | null
          level2_selfie_capture?: Json | null
          level2_selfie_deleted_at?: string | null
          level2_selfie_path?: string | null
          level2_status?: string
          level2_submitted_at?: string | null
          level2_tax_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_capture?: Json | null
          selfie_path?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          admin_note?: string | null
          country?: string
          created_at?: string
          date_of_birth?: string | null
          document_back_path?: string | null
          document_expires_at?: string | null
          document_number?: string | null
          document_path?: string | null
          document_type?: string
          full_name?: string
          id?: string
          kyc_level_1_status?: string
          kyc_level_2_status?: string
          level2_admin_note?: string | null
          level2_proof_issued_at?: string | null
          level2_proof_path?: string | null
          level2_proof_type?: string | null
          level2_reviewed_at?: string | null
          level2_reviewed_by?: string | null
          level2_selfie_capture?: Json | null
          level2_selfie_deleted_at?: string | null
          level2_selfie_path?: string | null
          level2_status?: string
          level2_submitted_at?: string | null
          level2_tax_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          selfie_capture?: Json | null
          selfie_path?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      leaderboard_engagement: {
        Row: {
          created_at: string
          kind: string
          position_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          kind: string
          position_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          kind?: string
          position_id?: string
          user_id?: string
        }
        Relationships: []
      }
      leaderboard_follows: {
        Row: {
          created_at: string
          leader_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          leader_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          leader_id?: string
          user_id?: string
        }
        Relationships: []
      }
      leaderboard_posts: {
        Row: {
          commentary: string | null
          created_at: string
          created_by: string
          display_name: string | null
          id: string
          position_id: string
          published_at: string | null
          review_note: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commentary?: string | null
          created_at?: string
          created_by: string
          display_name?: string | null
          id?: string
          position_id: string
          published_at?: string | null
          review_note?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          commentary?: string | null
          created_at?: string
          created_by?: string
          display_name?: string | null
          id?: string
          position_id?: string
          published_at?: string | null
          review_note?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leaderboard_posts_position_id_fkey"
            columns: ["position_id"]
            isOneToOne: true
            referencedRelation: "positions"
            referencedColumns: ["id"]
          },
        ]
      }
      market_insights: {
        Row: {
          active: boolean
          category: string
          content: string
          created_at: string
          created_by: string | null
          id: string
          source: string
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category: string
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          source: string
          title: string
        }
        Update: {
          active?: boolean
          category?: string
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          source?: string
          title?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          broadcast_id: string | null
          created_at: string
          id: string
          kind: string
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          broadcast_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          broadcast_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      operations_check_locks: {
        Row: {
          claimed_at: string
          name: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          name: string
        }
        Update: {
          claimed_at?: string
          name?: string
        }
        Relationships: []
      }
      operations_feed_checks: {
        Row: {
          checked_at: string
          detail: string
          feed: string
          last_success_at: string | null
          latency_ms: number
          row_count: number
          status: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          detail?: string
          feed: string
          last_success_at?: string | null
          latency_ms?: number
          row_count?: number
          status: string
        }
        Update: {
          checked_at?: string
          detail?: string
          feed?: string
          last_success_at?: string | null
          latency_ms?: number
          row_count?: number
          status?: string
        }
        Relationships: []
      }
      platform_setting_revisions: {
        Row: {
          actor_id: string | null
          after_value: Json | null
          before_value: Json | null
          created_at: string
          id: string
          key: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          after_value?: Json | null
          before_value?: Json | null
          created_at?: string
          id?: string
          key: string
        }
        Update: {
          actor_id?: string | null
          after_value?: Json | null
          before_value?: Json | null
          created_at?: string
          id?: string
          key?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      positions: {
        Row: {
          asset_class: Database["public"]["Enums"]["asset_class"]
          closed_at: string | null
          currency: string
          display_symbol: string
          engine_version: string
          entry_price: number
          exit_price: number | null
          fees_paid: number
          id: string
          leverage: number
          opened_at: string
          quantity: number
          realized_pnl: number | null
          side: Database["public"]["Enums"]["trade_side"]
          status: Database["public"]["Enums"]["position_status"]
          symbol: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asset_class: Database["public"]["Enums"]["asset_class"]
          closed_at?: string | null
          currency?: string
          display_symbol: string
          engine_version?: string
          entry_price: number
          exit_price?: number | null
          fees_paid?: number
          id?: string
          leverage?: number
          opened_at?: string
          quantity: number
          realized_pnl?: number | null
          side: Database["public"]["Enums"]["trade_side"]
          status?: Database["public"]["Enums"]["position_status"]
          symbol: string
          user_id: string
        }
        Update: {
          asset_class?: Database["public"]["Enums"]["asset_class"]
          closed_at?: string | null
          currency?: string
          display_symbol?: string
          engine_version?: string
          entry_price?: number
          exit_price?: number | null
          fees_paid?: number
          id?: string
          leverage?: number
          opened_at?: string
          quantity?: number
          realized_pnl?: number | null
          side?: Database["public"]["Enums"]["trade_side"]
          status?: Database["public"]["Enums"]["position_status"]
          symbol?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_frozen: boolean
          avatar_url: string | null
          base_currency: string
          created_at: string
          credit_score: number
          display_name: string
          display_name_updated_at: string | null
          email: string | null
          id: string
          margin_restricted: boolean
          outcome_mode: Database["public"]["Enums"]["outcome_mode"]
          preferences: NonNullable<Json>
          referral_code: string | null
          referral_rewards_usdt: number
          referred_by: string | null
          suspended_at: string | null
          suspended_by: string | null
          suspended_until: string | null
          suspension_note: string | null
          suspension_reason: string | null
          suspension_status: string
          trader_trust_score: number
          trading_frozen: boolean
          trust_score_override: number | null
          trust_score_updated_at: string | null
          uid: string | null
          verification_required: boolean
          vip_tier: string
          vip_upgraded_at: string | null
          withdrawal_password_hash: string | null
          withdrawal_password_updated_at: string | null
          withdrawals_disabled: boolean
        }
        ComputedFields: never
        Insert: {
          account_frozen?: boolean
          avatar_url?: string | null
          base_currency?: string
          created_at?: string
          credit_score?: number
          display_name?: string
          display_name_updated_at?: string | null
          email?: string | null
          id: string
          margin_restricted?: boolean
          outcome_mode?: Database["public"]["Enums"]["outcome_mode"]
          preferences?: NonNullable<Json>
          referral_code?: string | null
          referral_rewards_usdt?: number
          referred_by?: string | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspended_until?: string | null
          suspension_note?: string | null
          suspension_reason?: string | null
          suspension_status?: string
          trader_trust_score?: number
          trading_frozen?: boolean
          trust_score_override?: number | null
          trust_score_updated_at?: string | null
          uid?: string | null
          verification_required?: boolean
          vip_tier?: string
          vip_upgraded_at?: string | null
          withdrawal_password_hash?: string | null
          withdrawal_password_updated_at?: string | null
          withdrawals_disabled?: boolean
        }
        Update: {
          account_frozen?: boolean
          avatar_url?: string | null
          base_currency?: string
          created_at?: string
          credit_score?: number
          display_name?: string
          display_name_updated_at?: string | null
          email?: string | null
          id?: string
          margin_restricted?: boolean
          outcome_mode?: Database["public"]["Enums"]["outcome_mode"]
          preferences?: NonNullable<Json>
          referral_code?: string | null
          referral_rewards_usdt?: number
          referred_by?: string | null
          suspended_at?: string | null
          suspended_by?: string | null
          suspended_until?: string | null
          suspension_note?: string | null
          suspension_reason?: string | null
          suspension_status?: string
          trader_trust_score?: number
          trading_frozen?: boolean
          trust_score_override?: number | null
          trust_score_updated_at?: string | null
          uid?: string | null
          verification_required?: boolean
          vip_tier?: string
          vip_upgraded_at?: string | null
          withdrawal_password_hash?: string | null
          withdrawal_password_updated_at?: string | null
          withdrawals_disabled?: boolean
        }
        Relationships: []
      }
      referrals: {
        Row: {
          admin_note: string | null
          created_at: string
          id: string
          referee_id: string
          referral_code: string | null
          referrer_id: string
          reviewed_by: string | null
          reward_amount: number
          rewarded_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          created_at?: string
          id?: string
          referee_id: string
          referral_code?: string | null
          referrer_id: string
          reviewed_by?: string | null
          reward_amount?: number
          rewarded_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          id?: string
          referee_id?: string
          referral_code?: string | null
          referrer_id?: string
          reviewed_by?: string | null
          reward_amount?: number
          rewarded_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      scalping_tier_rules: {
        Row: {
          active: boolean
          allowed_pairs: string[]
          audit_reason: string
          commission_pct: number
          created_at: string
          daily_payout_cap: number | null
          deleted_at: string | null
          duration_seconds: number
          id: string
          label: string
          max_trade_amount: number | null
          min_trade_amount: number
          roi_pct: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          allowed_pairs?: string[]
          audit_reason: string
          commission_pct?: number
          created_at?: string
          daily_payout_cap?: number | null
          deleted_at?: string | null
          duration_seconds: number
          id?: string
          label: string
          max_trade_amount?: number | null
          min_trade_amount: number
          roi_pct: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          allowed_pairs?: string[]
          audit_reason?: string
          commission_pct?: number
          created_at?: string
          daily_payout_cap?: number | null
          deleted_at?: string | null
          duration_seconds?: number
          id?: string
          label?: string
          max_trade_amount?: number | null
          min_trade_amount?: number
          roi_pct?: number
          updated_at?: string
        }
        Relationships: []
      }
      security_logs: {
        Row: {
          created_at: string
          detail: string | null
          event: string
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string | null
          event: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          detail?: string | null
          event?: string
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_reports: {
        Row: {
          admin_note: string | null
          attachment_name: string | null
          attachment_path: string | null
          category: string
          created_at: string
          description: string
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          severity: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          category: string
          created_at?: string
          description: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          attachment_name?: string | null
          attachment_path?: string | null
          category?: string
          created_at?: string
          description?: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      session_replays: {
        Row: {
          chunk_index: number
          created_at: string
          device_id: string | null
          event_count: number
          events: NonNullable<Json>
          id: string
          route: string | null
          session_key: string
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chunk_index?: number
          created_at?: string
          device_id?: string | null
          event_count?: number
          events?: NonNullable<Json>
          id?: string
          route?: string | null
          session_key: string
          started_at?: string
          user_id: string
        }
        Update: {
          chunk_index?: number
          created_at?: string
          device_id?: string | null
          event_count?: number
          events?: NonNullable<Json>
          id?: string
          route?: string | null
          session_key?: string
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      simulation_accounts: {
        Row: {
          balance: number
          created_at: string
          outcome_mode: Database["public"]["Enums"]["outcome_mode"] | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          created_at?: string
          outcome_mode?: Database["public"]["Enums"]["outcome_mode"] | null
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          outcome_mode?: Database["public"]["Enums"]["outcome_mode"] | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulation_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      simulation_settings: {
        Row: {
          id: boolean
          outcome_mode: Database["public"]["Enums"]["outcome_mode"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          outcome_mode?: Database["public"]["Enums"]["outcome_mode"]
          updated_at?: string
        }
        Update: {
          id?: boolean
          outcome_mode?: Database["public"]["Enums"]["outcome_mode"]
          updated_at?: string
        }
        Relationships: []
      }
      simulation_trades: {
        Row: {
          applied_mode: Database["public"]["Enums"]["outcome_mode"] | null
          applied_source: string | null
          entry_price: number
          exit_override: number | null
          exit_price: number | null
          expires_at: string | null
          id: string
          kind: string
          leverage: number
          margin: number
          market_entry: NonNullable<Json>
          market_exit: Json | null
          net_pnl: number | null
          opened_at: string
          outcome_override: Database["public"]["Enums"]["outcome_mode"] | null
          payout: number | null
          payout_override: number | null
          quantity: number
          roi_pct: number | null
          settled_at: string | null
          side: string
          status: string
          symbol: string
          tier_terms: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          applied_mode?: Database["public"]["Enums"]["outcome_mode"] | null
          applied_source?: string | null
          entry_price: number
          exit_override?: number | null
          exit_price?: number | null
          expires_at?: string | null
          id?: string
          kind: string
          leverage: number
          margin: number
          market_entry: NonNullable<Json>
          market_exit?: Json | null
          net_pnl?: number | null
          opened_at?: string
          outcome_override?: Database["public"]["Enums"]["outcome_mode"] | null
          payout?: number | null
          payout_override?: number | null
          quantity: number
          roi_pct?: number | null
          settled_at?: string | null
          side: string
          status?: string
          symbol: string
          tier_terms?: Json | null
          user_id: string
        }
        Update: {
          applied_mode?: Database["public"]["Enums"]["outcome_mode"] | null
          applied_source?: string | null
          entry_price?: number
          exit_override?: number | null
          exit_price?: number | null
          expires_at?: string | null
          id?: string
          kind?: string
          leverage?: number
          margin?: number
          market_entry?: NonNullable<Json>
          market_exit?: Json | null
          net_pnl?: number | null
          opened_at?: string
          outcome_override?: Database["public"]["Enums"]["outcome_mode"] | null
          payout?: number | null
          payout_override?: number | null
          quantity?: number
          roi_pct?: number | null
          settled_at?: string | null
          side?: string
          status?: string
          symbol?: string
          tier_terms?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulation_trades_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "simulation_accounts"
            referencedColumns: ["user_id"]
          },
        ]
      }
      support_ticket_messages: {
        Row: {
          attachment_name: string | null
          attachment_path: string | null
          attachment_type: string | null
          body: string
          created_at: string
          hidden_from_customer_at: string | null
          hidden_from_staff_at: string | null
          id: string
          internal: boolean
          sender_id: string
          sender_role: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_type?: string | null
          body: string
          created_at?: string
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          internal?: boolean
          sender_id: string
          sender_role?: string
          ticket_id: string
        }
        Update: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_type?: string | null
          body?: string
          created_at?: string
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          internal?: boolean
          sender_id?: string
          sender_role?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          admin_last_read_at: string
          assigned_agent_id: string | null
          body: string | null
          category: string
          created_at: string
          email: string | null
          full_name: string | null
          hidden_from_customer_at: string | null
          hidden_from_staff_at: string | null
          id: string
          internal_notes: string | null
          last_response_at: string | null
          priority: string
          reference: string | null
          resolution_note: string | null
          status: string
          subject: string
          updated_at: string
          user_id: string
          vip_credit_drawdown_at: string | null
          vip_credit_review_note: string | null
          vip_credit_scenario: Json | null
          vip_credit_status: string
        }
        ComputedFields: never
        Insert: {
          admin_last_read_at?: string
          assigned_agent_id?: string | null
          body?: string | null
          category?: string
          created_at?: string
          email?: string | null
          full_name?: string | null
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          internal_notes?: string | null
          last_response_at?: string | null
          priority?: string
          reference?: string | null
          resolution_note?: string | null
          status?: string
          subject: string
          updated_at?: string
          user_id: string
          vip_credit_drawdown_at?: string | null
          vip_credit_review_note?: string | null
          vip_credit_scenario?: Json | null
          vip_credit_status?: string
        }
        Update: {
          admin_last_read_at?: string
          assigned_agent_id?: string | null
          body?: string | null
          category?: string
          created_at?: string
          email?: string | null
          full_name?: string | null
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          internal_notes?: string | null
          last_response_at?: string | null
          priority?: string
          reference?: string | null
          resolution_note?: string | null
          status?: string
          subject?: string
          updated_at?: string
          user_id?: string
          vip_credit_drawdown_at?: string | null
          vip_credit_review_note?: string | null
          vip_credit_scenario?: Json | null
          vip_credit_status?: string
        }
        Relationships: []
      }
      swaps: {
        Row: {
          created_at: string
          from_amount: number
          from_currency: string
          id: string
          rate: number
          to_amount: number
          to_currency: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_amount: number
          from_currency: string
          id?: string
          rate: number
          to_amount: number
          to_currency: string
          user_id: string
        }
        Update: {
          created_at?: string
          from_amount?: number
          from_currency?: string
          id?: string
          rate?: number
          to_amount?: number
          to_currency?: string
          user_id?: string
        }
        Relationships: []
      }
      trade_executions: {
        Row: {
          ack_latency_ms: number | null
          acknowledged_at: string | null
          created_at: string
          fill_latency_ms: number | null
          filled_at: string | null
          filled_qty: number
          id: string
          ref_id: string | null
          ref_type: string
          requested_qty: number
          side: string | null
          status: string
          submitted_at: string
          symbol: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ack_latency_ms?: number | null
          acknowledged_at?: string | null
          created_at?: string
          fill_latency_ms?: number | null
          filled_at?: string | null
          filled_qty?: number
          id?: string
          ref_id?: string | null
          ref_type: string
          requested_qty?: number
          side?: string | null
          status?: string
          submitted_at?: string
          symbol: string
          user_id: string
        }
        Update: {
          ack_latency_ms?: number | null
          acknowledged_at?: string | null
          created_at?: string
          fill_latency_ms?: number | null
          filled_at?: string | null
          filled_qty?: number
          id?: string
          ref_id?: string | null
          ref_type?: string
          requested_qty?: number
          side?: string | null
          status?: string
          submitted_at?: string
          symbol?: string
          user_id?: string
        }
        Relationships: []
      }
      trade_reconciliation: {
        Row: {
          kind: string
          reason: string
          recorded_at: string
          trade_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          kind: string
          reason: string
          recorded_at?: string
          trade_id: string
          user_id: string
        }
        Update: {
          kind?: string
          reason?: string
          recorded_at?: string
          trade_id?: string
          user_id?: string
        }
        Relationships: []
      }
      trade_settlements: {
        Row: {
          adjustments: number
          average_entry: number
          average_exit: number | null
          balance_after_close: number | null
          balance_after_open: number
          balance_before_close: number | null
          balance_before_open: number
          close_reason: string | null
          closing_fee: number
          currency: string
          expires_at: string | null
          funding_fee: number
          gross_pnl: number | null
          initial_margin: number
          kind: string
          leverage: number
          net_pnl: number | null
          notional: number
          opened_at: string
          opening_fee: number
          price_observed_at: string
          price_source: string
          product_type: string
          quantity: number
          roi_pct: number | null
          settled_at: string | null
          side: string
          status: string
          symbol: string
          trade_id: string
          user_id: string
          wallet_credit: number | null
        }
        ComputedFields: never
        Insert: {
          adjustments?: number
          average_entry: number
          average_exit?: number | null
          balance_after_close?: number | null
          balance_after_open: number
          balance_before_close?: number | null
          balance_before_open: number
          close_reason?: string | null
          closing_fee?: number
          currency: string
          expires_at?: string | null
          funding_fee?: number
          gross_pnl?: number | null
          initial_margin: number
          kind: string
          leverage: number
          net_pnl?: number | null
          notional: number
          opened_at: string
          opening_fee: number
          price_observed_at: string
          price_source: string
          product_type: string
          quantity: number
          roi_pct?: number | null
          settled_at?: string | null
          side: string
          status?: string
          symbol: string
          trade_id: string
          user_id: string
          wallet_credit?: number | null
        }
        Update: {
          adjustments?: number
          average_entry?: number
          average_exit?: number | null
          balance_after_close?: number | null
          balance_after_open?: number
          balance_before_close?: number | null
          balance_before_open?: number
          close_reason?: string | null
          closing_fee?: number
          currency?: string
          expires_at?: string | null
          funding_fee?: number
          gross_pnl?: number | null
          initial_margin?: number
          kind?: string
          leverage?: number
          net_pnl?: number | null
          notional?: number
          opened_at?: string
          opening_fee?: number
          price_observed_at?: string
          price_source?: string
          product_type?: string
          quantity?: number
          roi_pct?: number | null
          settled_at?: string | null
          side?: string
          status?: string
          symbol?: string
          trade_id?: string
          user_id?: string
          wallet_credit?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "trade_settlements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trading_program_requests: {
        Row: {
          created_at: string
          id: string
          leader_id: string | null
          leverage: number
          program: string
          requested_budget: number
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          leader_id?: string | null
          leverage?: number
          program: string
          requested_budget?: number
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          leader_id?: string | null
          leverage?: number
          program?: string
          requested_budget?: number
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trading_program_requests_leader_id_fkey"
            columns: ["leader_id"]
            isOneToOne: false
            referencedRelation: "copy_leader_applications"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "trading_program_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          kind: string
          note: string | null
          ref_id: string
          ref_table: string
          status: string
          tx_hash: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency: string
          id?: string
          kind: string
          note?: string | null
          ref_id: string
          ref_table: string
          status?: string
          tx_hash?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          kind?: string
          note?: string | null
          ref_id?: string
          ref_table?: string
          status?: string
          tx_hash?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      treasury_ledger: {
        Row: {
          actor_id: string
          actor_name: string | null
          amount: number
          counterparty_user_id: string | null
          created_at: string
          currency: string
          direction: string
          id: string
          reason: string
          treasury_balance_after: number
          user_balance_after: number | null
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          actor_name?: string | null
          amount: number
          counterparty_user_id?: string | null
          created_at?: string
          currency: string
          direction: string
          id?: string
          reason: string
          treasury_balance_after: number
          user_balance_after?: number | null
        }
        Update: {
          actor_id?: string
          actor_name?: string | null
          amount?: number
          counterparty_user_id?: string | null
          created_at?: string
          currency?: string
          direction?: string
          id?: string
          reason?: string
          treasury_balance_after?: number
          user_balance_after?: number | null
        }
        Relationships: []
      }
      treasury_wallets: {
        Row: {
          balance: number
          currency: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          currency: string
          updated_at?: string
        }
        Update: {
          balance?: number
          currency?: string
          updated_at?: string
        }
        Relationships: []
      }
      two_factor_sessions: {
        Row: {
          id: string
          session_id: string
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          session_id: string
          user_id: string
          verified_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      user_activity_logs: {
        Row: {
          action_type: string
          city: string | null
          country: string | null
          created_at: string
          device_id: string | null
          dom_events_json: NonNullable<Json>
          id: string
          ip_address: string | null
          label: string | null
          metadata_json: NonNullable<Json>
          route: string | null
          session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          city?: string | null
          country?: string | null
          created_at?: string
          device_id?: string | null
          dom_events_json?: NonNullable<Json>
          id?: string
          ip_address?: string | null
          label?: string | null
          metadata_json?: NonNullable<Json>
          route?: string | null
          session_id?: string | null
          user_id: string
        }
        Update: {
          action_type?: string
          city?: string | null
          country?: string | null
          created_at?: string
          device_id?: string | null
          dom_events_json?: NonNullable<Json>
          id?: string
          ip_address?: string | null
          label?: string | null
          metadata_json?: NonNullable<Json>
          route?: string | null
          session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_activity_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "user_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_fee_overrides: {
        Row: {
          futures_maker: number | null
          futures_taker: number | null
          note: string | null
          scalp_maker: number | null
          scalp_taker: number | null
          spot_maker: number | null
          spot_taker: number | null
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          futures_maker?: number | null
          futures_taker?: number | null
          note?: string | null
          scalp_maker?: number | null
          scalp_taker?: number | null
          spot_maker?: number | null
          spot_taker?: number | null
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          futures_maker?: number | null
          futures_taker?: number | null
          note?: string | null
          scalp_maker?: number | null
          scalp_taker?: number | null
          spot_maker?: number | null
          spot_taker?: number | null
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_recovery_codes: {
        Row: {
          code_hash: string
          created_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_security: {
        Row: {
          created_at: string
          failed_attempts: number
          last_totp_step: number | null
          locked_until: string | null
          pending_totp_secret: string | null
          totp_secret: string | null
          two_factor_enabled: boolean
          two_factor_verified_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          failed_attempts?: number
          last_totp_step?: number | null
          locked_until?: string | null
          pending_totp_secret?: string | null
          totp_secret?: string | null
          two_factor_enabled?: boolean
          two_factor_verified_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          failed_attempts?: number
          last_totp_step?: number | null
          locked_until?: string | null
          pending_totp_secret?: string | null
          totp_secret?: string | null
          two_factor_enabled?: boolean
          two_factor_verified_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          asn: string | null
          browser: string
          browser_version: string | null
          city: string | null
          country: string | null
          created_at: string
          current_path: string | null
          device_id: string
          device_model: string | null
          device_type: string | null
          device_vendor: string | null
          id: string
          ip_address: string | null
          is_online: boolean
          isp: string | null
          last_active_at: string
          latitude: number | null
          longitude: number | null
          os: string
          os_version: string | null
          region: string | null
          screen_resolution: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          asn?: string | null
          browser?: string
          browser_version?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          current_path?: string | null
          device_id: string
          device_model?: string | null
          device_type?: string | null
          device_vendor?: string | null
          id?: string
          ip_address?: string | null
          is_online?: boolean
          isp?: string | null
          last_active_at?: string
          latitude?: number | null
          longitude?: number | null
          os?: string
          os_version?: string | null
          region?: string | null
          screen_resolution?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          asn?: string | null
          browser?: string
          browser_version?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          current_path?: string | null
          device_id?: string
          device_model?: string | null
          device_type?: string | null
          device_vendor?: string | null
          id?: string
          ip_address?: string | null
          is_online?: boolean
          isp?: string | null
          last_active_at?: string
          latitude?: number | null
          longitude?: number | null
          os?: string
          os_version?: string | null
          region?: string | null
          screen_resolution?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_withdrawal_limits: {
        Row: {
          daily_limit_usdt: number
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          daily_limit_usdt: number
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          daily_limit_usdt?: number
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      vip_access: {
        Row: {
          accepted_at: string | null
          agent_joined_at: string | null
          agent_last_seen_at: string | null
          assigned_to: string | null
          created_at: string
          granted_by: string | null
          hidden_from_customer_at: string | null
          hidden_from_staff_at: string | null
          id: string
          resolved_at: string | null
          role_key: string
          thread_status: string
          unlocked: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          agent_joined_at?: string | null
          agent_last_seen_at?: string | null
          assigned_to?: string | null
          created_at?: string
          granted_by?: string | null
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          resolved_at?: string | null
          role_key: string
          thread_status?: string
          unlocked?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          agent_joined_at?: string | null
          agent_last_seen_at?: string | null
          assigned_to?: string | null
          created_at?: string
          granted_by?: string | null
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          resolved_at?: string | null
          role_key?: string
          thread_status?: string
          unlocked?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      vip_accounts: {
        Row: {
          account_manager_email: string | null
          account_manager_name: string | null
          evaluated_at: string | null
          futures_volume_30d: number
          grace_until: string | null
          level: number
          portfolio_usdt: number
          recommended_level: number | null
          scalp_volume_30d: number
          spot_volume_30d: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_manager_email?: string | null
          account_manager_name?: string | null
          evaluated_at?: string | null
          futures_volume_30d?: number
          grace_until?: string | null
          level?: number
          portfolio_usdt?: number
          recommended_level?: number | null
          scalp_volume_30d?: number
          spot_volume_30d?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          account_manager_email?: string | null
          account_manager_name?: string | null
          evaluated_at?: string | null
          futures_volume_30d?: number
          grace_until?: string | null
          level?: number
          portfolio_usdt?: number
          recommended_level?: number | null
          scalp_volume_30d?: number
          spot_volume_30d?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      vip_fee_tiers: {
        Row: {
          futures_maker: number
          futures_taker: number
          level: number
          min_collateral_usdt: number
          min_eth_holdings: number
          min_futures_volume: number
          min_portfolio_usdt: number
          min_scalp_volume: number
          min_spot_volume: number
          name: string
          scalp_maker: number
          scalp_taker: number
          spot_maker: number
          spot_taker: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          futures_maker?: number
          futures_taker?: number
          level: number
          min_collateral_usdt?: number
          min_eth_holdings?: number
          min_futures_volume?: number
          min_portfolio_usdt?: number
          min_scalp_volume?: number
          min_spot_volume?: number
          name: string
          scalp_maker?: number
          scalp_taker?: number
          spot_maker?: number
          spot_taker?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          futures_maker?: number
          futures_taker?: number
          level?: number
          min_collateral_usdt?: number
          min_eth_holdings?: number
          min_futures_volume?: number
          min_portfolio_usdt?: number
          min_scalp_volume?: number
          min_spot_volume?: number
          name?: string
          scalp_maker?: number
          scalp_taker?: number
          spot_maker?: number
          spot_taker?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      vip_messages: {
        Row: {
          attachment_name: string | null
          attachment_path: string | null
          attachment_size: number | null
          attachment_type: string | null
          body: string
          created_at: string
          hidden_from_customer_at: string | null
          hidden_from_staff_at: string | null
          id: string
          is_internal: boolean
          read_at: string | null
          role_key: string
          sender_id: string | null
          sender_role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          attachment_type?: string | null
          body: string
          created_at?: string
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          is_internal?: boolean
          read_at?: string | null
          role_key: string
          sender_id?: string | null
          sender_role: string
          user_id: string
        }
        Update: {
          attachment_name?: string | null
          attachment_path?: string | null
          attachment_size?: number | null
          attachment_type?: string | null
          body?: string
          created_at?: string
          hidden_from_customer_at?: string | null
          hidden_from_staff_at?: string | null
          id?: string
          is_internal?: boolean
          read_at?: string | null
          role_key?: string
          sender_id?: string | null
          sender_role?: string
          user_id?: string
        }
        Relationships: []
      }
      vip_research_reports: {
        Row: {
          author: string
          body: string
          category: string
          created_at: string
          created_by: string | null
          id: string
          published: boolean
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          body: string
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          published?: boolean
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          body?: string
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          published?: boolean
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      vip_specialists: {
        Row: {
          active: boolean
          availability: string
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          role_key: string
          role_label: string
          staff_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          availability?: string
          avatar_url?: string | null
          created_at?: string
          full_name: string
          id?: string
          role_key: string
          role_label: string
          staff_id: string
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          availability?: string
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          role_key?: string
          role_label?: string
          staff_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance: number
          currency: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          currency: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          currency?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      watchlist: {
        Row: {
          created_at: string
          id: string
          symbol: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          symbol: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          symbol?: string
          user_id?: string
        }
        Relationships: []
      }
      withdrawals: {
        Row: {
          admin_note: string | null
          amount: number
          coin: string
          created_at: string
          destination_address: string
          id: string
          network: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["request_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount: number
          coin: string
          created_at?: string
          destination_address: string
          id?: string
          network: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          amount?: number
          coin?: string
          created_at?: string
          destination_address?: string
          id?: string
          network?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_vip_queue: {
        Args: { p_agent_id: string; p_role_key: string; p_user_id: string }
        Returns: boolean
      }
      activate_cleared_vip: {
        Args: { p_actor: string; p_level: number; p_user: string }
        Returns: undefined
      }
      apply_balance_correction: {
        Args: {
          p_actor: string
          p_amount: number
          p_currency: string
          p_kind: string
          p_mode: string
          p_reason: string
          p_request?: string
          p_user: string
        }
        Returns: number
      }
      capture_desk_performance: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      claim_operations_feed_check: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      copy_leader_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          bio: string
          closed_trades: number
          leader_id: string
          public_name: string
          roi_pct: number
          win_rate_pct: number
        }[]
      }
      finalize_kyc_biometric_purge: {
        Args: {
          p_actor: string
          p_expected_path: string
          p_id: string
          p_reason: string
        }
        Returns: boolean
      }
      flag_trade_reconciliation: {
        Args: { p_id: string; p_user: string }
        Returns: undefined
      }
      generate_uid7: { Args: Record<PropertyKey, never>; Returns: string }
      get_prime_architecture: {
        Args: Record<PropertyKey, never>
        Returns: {
          level: number
          min_collateral_usdt: number
          min_eth_holdings: number
          min_portfolio_usdt: number
          name: string
        }[]
      }
      get_prime_fee_schedule: {
        Args: Record<PropertyKey, never>
        Returns: {
          futures_maker: number
          futures_taker: number
          level: number
          min_portfolio_usdt: number
          scalp_maker: number
          scalp_taker: number
          spot_maker: number
          spot_taker: number
        }[]
      }
      get_vip_ecosystem_config: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      has_role:
        | {
            Args: {
              _role: Database["public"]["Enums"]["app_role"]
              _user_id: string
            }
            Returns: boolean
          }
        | { Args: { _role: string; _user_id: string }; Returns: boolean }
      leaderboard_desks: {
        Args: { p_asset?: string }
        Returns: {
          asset_class: string
          avatar_url: string
          bio: string
          closed_at: string
          copy_traders: number
          display_symbol: string
          entry_price: number
          exit_price: number
          kyc_verified: boolean
          leader_id: string
          leverage: number
          margin_30d: number
          max_drawdown_pct: number
          pnl_30d: number
          pnl_pct: number
          position_id: string
          public_name: string
          realized_pnl: number
          shares: number
          sharpe: number
          side: string
          sortino: number
          symbol: string
          trades_30d: number
          views: number
          vip_level: number
          volume_30d: number
        }[]
      }
      leaderboard_feed: {
        Args: { p_asset?: string }
        Returns: {
          asset_class: string
          avatar_url: string
          bio: string
          closed_at: string
          display_symbol: string
          entry_price: number
          exit_price: number
          followers: number
          leader_id: string
          leverage: number
          likes: number
          pnl_pct: number
          position_id: string
          public_name: string
          realized_pnl: number
          reposts: number
          side: string
          symbol: string
          views: number
        }[]
      }
      open_linear_trade: {
        Args: {
          p_asset: string
          p_currency: string
          p_display: string
          p_fee_rate: number
          p_kind: string
          p_leverage: number
          p_quote: Json
          p_side: string
          p_size: number
          p_symbol: string
          p_tier?: string
          p_user: string
          p_version?: string
        }
        Returns: string
      }
      operations_health_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      purge_old_session_replays: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      record_self_alert: {
        Args: { p_body: string; p_kind: string; p_title: string }
        Returns: boolean
      }
      record_vip_simulated_drawdown: {
        Args: { p_id: string; p_user: string }
        Returns: undefined
      }
      request_prime_allocation: {
        Args: { p_level: number; p_user_id: string }
        Returns: string
      }
      request_withdrawal_atomic: {
        Args: {
          p_amount: number
          p_coin: string
          p_destination: string
          p_network: string
          p_user: string
        }
        Returns: Json
      }
      restore_platform_setting: {
        Args: { p_actor: string; p_reason: string; p_revision: string }
        Returns: undefined
      }
      review_balance_correction: {
        Args: { p_action: string; p_actor: string; p_id: string }
        Returns: number
      }
      review_vip_credit: {
        Args: {
          p_actor: string
          p_id: string
          p_reason: string
          p_status: string
        }
        Returns: undefined
      }
      review_withdrawal_atomic: {
        Args: {
          p_id: string
          p_note: string
          p_reviewer: string
          p_status: string
        }
        Returns: Json
      }
      reward_referral_atomic: {
        Args: { p_actor: string; p_amount: number; p_id: string }
        Returns: Json
      }
      set_withdrawal_password: {
        Args: { p_password_hash: string; p_user_id: string }
        Returns: Json
      }
      settle_contract_atomic: {
        Args: {
          p_exit: number
          p_id: string
          p_payout: number
          p_result: string
          p_user: string
        }
        Returns: Json
      }
      settle_deposit_atomic: {
        Args: {
          p_id: string
          p_note: string
          p_reviewer: string
          p_status: string
        }
        Returns: Json
      }
      settle_linear_trade: {
        Args: {
          p_close_rate: number
          p_id: string
          p_quote: Json
          p_user: string
        }
        Returns: Json
      }
      simulation_command: {
        Args: { p_action: string; p_actor: string; p_data: Json }
        Returns: Json
      }
      swap_assets_atomic: {
        Args: {
          p_from: string
          p_from_amount: number
          p_rate: number
          p_to: string
          p_to_amount: number
          p_user: string
        }
        Returns: Json
      }
      treasury_transfer: {
        Args: {
          p_actor: string
          p_actor_name: string
          p_amount: number
          p_currency: string
          p_direction: string
          p_reason: string
          p_user: string
        }
        Returns: Json
      }
      validate_execution_quote: {
        Args: { p_earliest?: string; p_quote: Json }
        Returns: undefined
      }
      verify_cron_token: {
        Args: { p_name: string; p_token: string }
        Returns: boolean
      }
      verify_withdrawal_password: {
        Args: { p_provided_hash: string; p_user_id: string }
        Returns: boolean
      }
      wallet_adjust: {
        Args: { p_currency: string; p_delta: number; p_user: string }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "agent" | "user" | "finance"
      asset_class: "crypto" | "stock" | "future" | "forex" | "metal"
      outcome_mode: "normal" | "force_win" | "force_loss"
      position_status: "open" | "closed"
      request_status: "pending" | "approved" | "rejected" | "unsubmitted"
      trade_side: "long" | "short"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "agent", "user", "finance"],
      asset_class: ["crypto", "stock", "future", "forex", "metal"],
      outcome_mode: ["normal", "force_win", "force_loss"],
      position_status: ["open", "closed"],
      request_status: ["pending", "approved", "rejected", "unsubmitted"],
      trade_side: ["long", "short"],
    },
  },
} as const
