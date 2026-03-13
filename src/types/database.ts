// Database types generated from Supabase schema

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          avatar_url: string | null;
          role: 'coach' | 'parent';
          notification_preferences: Json;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          avatar_url?: string | null;
          role?: 'coach' | 'parent';
          notification_preferences?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          avatar_url?: string | null;
          role?: 'coach' | 'parent';
          notification_preferences?: Json;
          created_at?: string;
        };
      };
      teams: {
        Row: {
          id: string;
          name: string;
          sport: string | null;
          season: string | null;
          invite_code: string | null;
          coach_id: string | null;
          billing_owner_id: string | null;
          calendar_feed_token: string | null;
          is_active: boolean;
          settings: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          sport?: string | null;
          season?: string | null;
          invite_code?: string | null;
          coach_id?: string | null;
          billing_owner_id?: string | null;
          calendar_feed_token?: string | null;
          is_active?: boolean;
          settings?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          sport?: string | null;
          season?: string | null;
          invite_code?: string | null;
          coach_id?: string | null;
          billing_owner_id?: string | null;
          calendar_feed_token?: string | null;
          is_active?: boolean;
          settings?: Json;
          created_at?: string;
        };
      };
      team_members: {
        Row: {
          id: string;
          team_id: string;
          user_id: string;
          role: 'coach' | 'assistant' | 'parent';
          joined_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          user_id: string;
          role?: 'coach' | 'assistant' | 'parent';
          joined_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          user_id?: string;
          role?: 'coach' | 'assistant' | 'parent';
          joined_at?: string;
        };
      };
      players: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          jersey_number: string | null;
          position: string | null;
          date_of_birth: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
          jersey_number?: string | null;
          position?: string | null;
          date_of_birth?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          name?: string;
          jersey_number?: string | null;
          position?: string | null;
          date_of_birth?: string | null;
          notes?: string | null;
          created_at?: string;
        };
      };
      player_parents: {
        Row: {
          id: string;
          player_id: string;
          parent_id: string;
          relationship: 'mother' | 'father' | 'guardian' | 'other' | null;
        };
        Insert: {
          id?: string;
          player_id: string;
          parent_id: string;
          relationship?: 'mother' | 'father' | 'guardian' | 'other' | null;
        };
        Update: {
          id?: string;
          player_id?: string;
          parent_id?: string;
          relationship?: 'mother' | 'father' | 'guardian' | 'other' | null;
        };
      };
      events: {
        Row: {
          id: string;
          team_id: string;
          type: 'game' | 'practice' | 'other';
          title: string;
          description: string | null;
          location: string | null;
          location_url: string | null;
          opponent: string | null;
          start_time: string;
          end_time: string | null;
          rsvp_deadline: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          type: 'game' | 'practice' | 'other';
          title: string;
          description?: string | null;
          location?: string | null;
          location_url?: string | null;
          opponent?: string | null;
          start_time: string;
          end_time?: string | null;
          rsvp_deadline?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          type?: 'game' | 'practice' | 'other';
          title?: string;
          description?: string | null;
          location?: string | null;
          location_url?: string | null;
          opponent?: string | null;
          start_time?: string;
          end_time?: string | null;
          rsvp_deadline?: string | null;
          notes?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };
      event_rsvps: {
        Row: {
          id: string;
          event_id: string;
          user_id: string;
          player_id: string | null;
          status: 'attending' | 'not_attending' | 'maybe';
          guest_count: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          user_id: string;
          player_id?: string | null;
          status: 'attending' | 'not_attending' | 'maybe';
          guest_count?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          user_id?: string;
          player_id?: string | null;
          status?: 'attending' | 'not_attending' | 'maybe';
          guest_count?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      announcements: {
        Row: {
          id: string;
          team_id: string;
          title: string;
          body: string | null;
          priority: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          title: string;
          body?: string | null;
          priority?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          title?: string;
          body?: string | null;
          priority?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
      };
      announcement_reads: {
        Row: {
          id: string;
          announcement_id: string;
          user_id: string;
          read_at: string;
        };
        Insert: {
          id?: string;
          announcement_id: string;
          user_id: string;
          read_at?: string;
        };
        Update: {
          id?: string;
          announcement_id?: string;
          user_id?: string;
          read_at?: string;
        };
      };
      comments: {
        Row: {
          id: string;
          event_id: string;
          content: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          content: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          content?: string;
          created_by?: string | null;
          created_at?: string;
        };
      };
      volunteer_slots: {
        Row: {
          id: string;
          event_id: string;
          role: string;
          assigned_to: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          role: string;
          assigned_to?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          role?: string;
          assigned_to?: string | null;
          created_at?: string;
        };
      };
      practice_plans: {
        Row: {
          id: string;
          team_id: string;
          event_id: string | null;
          title: string;
          description: string | null;
          duration_minutes: number | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          event_id?: string | null;
          title: string;
          description?: string | null;
          duration_minutes?: number | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          event_id?: string | null;
          title?: string;
          description?: string | null;
          duration_minutes?: number | null;
          created_by?: string | null;
          created_at?: string;
        };
      };
      drills: {
        Row: {
          id: string;
          practice_plan_id: string;
          name: string;
          description: string | null;
          duration_minutes: number | null;
          equipment: string[] | null;
          order_index: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          practice_plan_id: string;
          name: string;
          description?: string | null;
          duration_minutes?: number | null;
          equipment?: string[] | null;
          order_index?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          practice_plan_id?: string;
          name?: string;
          description?: string | null;
          duration_minutes?: number | null;
          equipment?: string[] | null;
          order_index?: number | null;
          created_at?: string;
        };
      };
      drill_templates: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          description: string | null;
          duration_minutes: number | null;
          equipment: string[] | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
          description?: string | null;
          duration_minutes?: number | null;
          equipment?: string[] | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          name?: string;
          description?: string | null;
          duration_minutes?: number | null;
          equipment?: string[] | null;
          created_by?: string | null;
          created_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          team_id: string | null;
          type: 'announcement' | 'comment' | 'event_reminder' | 'volunteer_reminder' | 'rsvp_update' | 'billing';
          title: string;
          body: string;
          link_path: string | null;
          source_table: string | null;
          source_id: string | null;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          team_id?: string | null;
          type: 'announcement' | 'comment' | 'event_reminder' | 'volunteer_reminder' | 'rsvp_update' | 'billing';
          title: string;
          body: string;
          link_path?: string | null;
          source_table?: string | null;
          source_id?: string | null;
          read_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          team_id?: string | null;
          type?: 'announcement' | 'comment' | 'event_reminder' | 'volunteer_reminder' | 'rsvp_update' | 'billing';
          title?: string;
          body?: string;
          link_path?: string | null;
          source_table?: string | null;
          source_id?: string | null;
          read_at?: string | null;
          created_at?: string;
        };
      };
      push_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          endpoint?: string;
          p256dh?: string;
          auth?: string;
          user_agent?: string | null;
          created_at?: string;
        };
      };
      notification_preferences: {
        Row: {
          user_id: string;
          push_enabled: boolean;
          in_app_enabled: boolean;
          announcement_enabled: boolean;
          comment_enabled: boolean;
          event_reminder_enabled: boolean;
          volunteer_reminder_enabled: boolean;
          rsvp_update_enabled: boolean;
          billing_enabled: boolean;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          push_enabled?: boolean;
          in_app_enabled?: boolean;
          announcement_enabled?: boolean;
          comment_enabled?: boolean;
          event_reminder_enabled?: boolean;
          volunteer_reminder_enabled?: boolean;
          rsvp_update_enabled?: boolean;
          billing_enabled?: boolean;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          push_enabled?: boolean;
          in_app_enabled?: boolean;
          announcement_enabled?: boolean;
          comment_enabled?: boolean;
          event_reminder_enabled?: boolean;
          volunteer_reminder_enabled?: boolean;
          rsvp_update_enabled?: boolean;
          billing_enabled?: boolean;
          updated_at?: string;
        };
      };
      subscriptions: {
        Row: {
          id: string;
          team_id: string;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete';
          trial_ends_at: string | null;
          current_period_end: string | null;
          cancel_at_period_end: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          status?: 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete';
          trial_ends_at?: string | null;
          current_period_end?: string | null;
          cancel_at_period_end?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          status?: 'trialing' | 'active' | 'past_due' | 'canceled' | 'incomplete';
          trial_ends_at?: string | null;
          current_period_end?: string | null;
          cancel_at_period_end?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      billing_events: {
        Row: {
          id: string;
          team_id: string | null;
          stripe_event_id: string;
          type: string;
          payload: Json;
          processed_at: string;
        };
        Insert: {
          id?: string;
          team_id?: string | null;
          stripe_event_id: string;
          type: string;
          payload: Json;
          processed_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string | null;
          stripe_event_id?: string;
          type?: string;
          payload?: Json;
          processed_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      handle_new_user: {
        Args: Record<string, never>;
        Returns: void;
      };
      update_updated_at: {
        Args: Record<string, never>;
        Returns: void;
      };
    };
    Enums: {
      [_ in never]: never;
    };
  };
}

// Convenience type aliases
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Team = Database['public']['Tables']['teams']['Row'];
export type TeamMember = Database['public']['Tables']['team_members']['Row'];
export type Player = Database['public']['Tables']['players']['Row'];
export type PlayerParent = Database['public']['Tables']['player_parents']['Row'];
export type Event = Database['public']['Tables']['events']['Row'];
export type EventRsvp = Database['public']['Tables']['event_rsvps']['Row'];
export type Announcement = Database['public']['Tables']['announcements']['Row'];
export type AnnouncementRead = Database['public']['Tables']['announcement_reads']['Row'];
export type Comment = Database['public']['Tables']['comments']['Row'];
export type VolunteerSlot = Database['public']['Tables']['volunteer_slots']['Row'];
export type PracticePlan = Database['public']['Tables']['practice_plans']['Row'];
export type Drill = Database['public']['Tables']['drills']['Row'];
export type DrillTemplate = Database['public']['Tables']['drill_templates']['Row'];
export type Notification = Database['public']['Tables']['notifications']['Row'];
export type PushSubscription = Database['public']['Tables']['push_subscriptions']['Row'];
export type NotificationPreference = Database['public']['Tables']['notification_preferences']['Row'];
export type Subscription = Database['public']['Tables']['subscriptions']['Row'];
export type BillingEvent = Database['public']['Tables']['billing_events']['Row'];

// Insert types
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type TeamInsert = Database['public']['Tables']['teams']['Insert'];
export type TeamMemberInsert = Database['public']['Tables']['team_members']['Insert'];
export type PlayerInsert = Database['public']['Tables']['players']['Insert'];
export type PlayerParentInsert = Database['public']['Tables']['player_parents']['Insert'];
export type EventInsert = Database['public']['Tables']['events']['Insert'];
export type EventRsvpInsert = Database['public']['Tables']['event_rsvps']['Insert'];
export type AnnouncementInsert = Database['public']['Tables']['announcements']['Insert'];
export type CommentInsert = Database['public']['Tables']['comments']['Insert'];
export type VolunteerSlotInsert = Database['public']['Tables']['volunteer_slots']['Insert'];
export type PracticePlanInsert = Database['public']['Tables']['practice_plans']['Insert'];
export type DrillInsert = Database['public']['Tables']['drills']['Insert'];
export type DrillTemplateInsert = Database['public']['Tables']['drill_templates']['Insert'];
export type NotificationInsert = Database['public']['Tables']['notifications']['Insert'];
export type PushSubscriptionInsert = Database['public']['Tables']['push_subscriptions']['Insert'];
export type NotificationPreferenceInsert = Database['public']['Tables']['notification_preferences']['Insert'];
export type SubscriptionInsert = Database['public']['Tables']['subscriptions']['Insert'];
export type BillingEventInsert = Database['public']['Tables']['billing_events']['Insert'];

// Update types
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];
export type TeamUpdate = Database['public']['Tables']['teams']['Update'];
export type TeamMemberUpdate = Database['public']['Tables']['team_members']['Update'];
export type PlayerUpdate = Database['public']['Tables']['players']['Update'];
export type EventUpdate = Database['public']['Tables']['events']['Update'];
export type EventRsvpUpdate = Database['public']['Tables']['event_rsvps']['Update'];
export type AnnouncementUpdate = Database['public']['Tables']['announcements']['Update'];
export type CommentUpdate = Database['public']['Tables']['comments']['Update'];
export type VolunteerSlotUpdate = Database['public']['Tables']['volunteer_slots']['Update'];
export type PracticePlanUpdate = Database['public']['Tables']['practice_plans']['Update'];
export type DrillTemplateUpdate = Database['public']['Tables']['drill_templates']['Update'];
export type NotificationUpdate = Database['public']['Tables']['notifications']['Update'];
export type PushSubscriptionUpdate = Database['public']['Tables']['push_subscriptions']['Update'];
export type NotificationPreferenceUpdate = Database['public']['Tables']['notification_preferences']['Update'];
export type SubscriptionUpdate = Database['public']['Tables']['subscriptions']['Update'];

// Extended types with relations
export interface TeamWithRole extends Team {
  role: 'coach' | 'assistant' | 'parent';
}

export interface TeamMemberWithProfile extends TeamMember {
  profiles: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    role: 'coach' | 'parent';
  };
}

export interface EventWithRsvpCount extends Event {
  rsvp_count: {
    attending: number;
    not_attending: number;
    maybe: number;
  };
}

export interface CommentWithProfile extends Comment {
  profiles: {
    id: string;
    full_name: string;
    avatar_url: string | null;
  } | null;
}

export interface VolunteerSlotWithProfile extends VolunteerSlot {
  profiles: {
    id: string;
    full_name: string;
    avatar_url: string | null;
  } | null;
}

export interface PlayerWithParents extends Player {
  parents: Array<{
    id: string;
    full_name: string;
    relationship: string | null;
  }>;
}
