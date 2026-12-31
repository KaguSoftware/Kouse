
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "activity": {
                  Row: {
                    "action": string,"action_id": string | null,"changed": (string)[],"created_at": string,"created_by": string | null,"id": number,"record_id": string,"space_id": string,"table_name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"action_id"?: string | null,"changed"?: (string)[],"created_at"?: string,"created_by"?: string | null,"id"?: never,"record_id": string,"space_id": string,"table_name": string
                  }
                  Update: {
                    "action"?: string,"action_id"?: string | null,"changed"?: (string)[],"created_at"?: string,"created_by"?: string | null,"id"?: never,"record_id"?: string,"space_id"?: string,"table_name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "activity_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    }
                  ]
                },"bill_changes": {
                  Row: {
                    "bill_id": string,"created_at": string,"created_by": string | null,"deleted_at": string | null,"id": string,"moved_to_on": string | null,"original_on": string,"skipped": boolean,"space_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bill_id": string,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"id"?: string,"moved_to_on"?: string | null,"original_on": string,"skipped"?: boolean,"space_id": string,"updated_at"?: string
                  }
                  Update: {
                    "bill_id"?: string,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"id"?: string,"moved_to_on"?: string | null,"original_on"?: string,"skipped"?: boolean,"space_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bill_changes_space_id_bill_id_fkey"
      columns: ["space_id","bill_id"]
isOneToOne: false
      referencedRelation: "bills"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "bill_changes_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    }
                  ]
                },"bills": {
                  Row: {
                    "amount_minor": number | null,"category_id": string | null,"created_at": string,"created_by": string | null,"currency": string,"deleted_at": string | null,"direction": Database["public"]['Enums']["money_direction"],"id": string,"notes": string | null,"person_id": string | null,"repeat_every": number,"repeat_unit": Database["public"]['Enums']["repeat_unit"],"repeat_until": string | null,"space_id": string,"starts_on": string,"title": string,"updated_at": string,"visibility": Database["public"]['Enums']["visibility"]
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_minor"?: number | null,"category_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"currency": string,"deleted_at"?: string | null,"direction"?: Database["public"]['Enums']["money_direction"],"id"?: string,"notes"?: string | null,"person_id"?: string | null,"repeat_every"?: number,"repeat_unit"?: Database["public"]['Enums']["repeat_unit"],"repeat_until"?: string | null,"space_id": string,"starts_on": string,"title": string,"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Update: {
                    "amount_minor"?: number | null,"category_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"deleted_at"?: string | null,"direction"?: Database["public"]['Enums']["money_direction"],"id"?: string,"notes"?: string | null,"person_id"?: string | null,"repeat_every"?: number,"repeat_unit"?: Database["public"]['Enums']["repeat_unit"],"repeat_until"?: string | null,"space_id"?: string,"starts_on"?: string,"title"?: string,"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "bills_space_id_category_id_fkey"
      columns: ["space_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "bills_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "bills_space_id_person_id_fkey"
      columns: ["space_id","person_id"]
isOneToOne: false
      referencedRelation: "people"
      referencedColumns: ["space_id","id"]
    }
                  ]
                },"categories": {
                  Row: {
                    "created_at": string,"created_by": string | null,"deleted_at": string | null,"direction": Database["public"]['Enums']["money_direction"],"icon": string | null,"id": string,"name": string,"space_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"direction"?: Database["public"]['Enums']["money_direction"],"icon"?: string | null,"id"?: string,"name": string,"space_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"direction"?: Database["public"]['Enums']["money_direction"],"icon"?: string | null,"id"?: string,"name"?: string,"space_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "categories_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    }
                  ]
                },"checklist_items": {
                  Row: {
                    "created_at": string,"created_by": string | null,"deleted_at": string | null,"document_id": string | null,"done_at": string | null,"event_id": string,"id": string,"position": number,"space_id": string,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"document_id"?: string | null,"done_at"?: string | null,"event_id": string,"id"?: string,"position"?: number,"space_id": string,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"document_id"?: string | null,"done_at"?: string | null,"event_id"?: string,"id"?: string,"position"?: number,"space_id"?: string,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "checklist_items_space_id_document_id_fkey"
      columns: ["space_id","document_id"]
isOneToOne: false
      referencedRelation: "documents"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "checklist_items_space_id_event_id_fkey"
      columns: ["space_id","event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "checklist_items_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    }
                  ]
                },"documents": {
                  Row: {
                    "amount_minor": number | null,"created_at": string,"created_by": string | null,"currency": string | null,"deleted_at": string | null,"entry_id": string | null,"file_id": string | null,"id": string,"issued_on": string | null,"period_end": string | null,"period_start": string | null,"sender": string | null,"space_id": string,"title": string,"type": Database["public"]['Enums']["document_type"],"updated_at": string,"visibility": Database["public"]['Enums']["visibility"]
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_minor"?: number | null,"created_at"?: string,"created_by"?: string | null,"currency"?: string | null,"deleted_at"?: string | null,"entry_id"?: string | null,"file_id"?: string | null,"id"?: string,"issued_on"?: string | null,"period_end"?: string | null,"period_start"?: string | null,"sender"?: string | null,"space_id": string,"title": string,"type"?: Database["public"]['Enums']["document_type"],"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Update: {
                    "amount_minor"?: number | null,"created_at"?: string,"created_by"?: string | null,"currency"?: string | null,"deleted_at"?: string | null,"entry_id"?: string | null,"file_id"?: string | null,"id"?: string,"issued_on"?: string | null,"period_end"?: string | null,"period_start"?: string | null,"sender"?: string | null,"space_id"?: string,"title"?: string,"type"?: Database["public"]['Enums']["document_type"],"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "documents_space_id_entry_id_fkey"
      columns: ["space_id","entry_id"]
isOneToOne: false
      referencedRelation: "entries"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "documents_space_id_file_id_fkey"
      columns: ["space_id","file_id"]
isOneToOne: false
      referencedRelation: "files"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "documents_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    }
                  ]
                },"entries": {
                  Row: {
                    "amount_minor": number,"bill_date": string | null,"bill_id": string | null,"category_id": string | null,"created_at": string,"created_by": string | null,"currency": string,"deleted_at": string | null,"direction": Database["public"]['Enums']["money_direction"],"file_id": string | null,"id": string,"notes": string | null,"occurred_on": string,"paid_by": string | null,"space_id": string,"title": string,"updated_at": string,"visibility": Database["public"]['Enums']["visibility"]
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_minor": number,"bill_date"?: string | null,"bill_id"?: string | null,"category_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"currency": string,"deleted_at"?: string | null,"direction"?: Database["public"]['Enums']["money_direction"],"file_id"?: string | null,"id"?: string,"notes"?: string | null,"occurred_on": string,"paid_by"?: string | null,"space_id": string,"title": string,"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Update: {
                    "amount_minor"?: number,"bill_date"?: string | null,"bill_id"?: string | null,"category_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"deleted_at"?: string | null,"direction"?: Database["public"]['Enums']["money_direction"],"file_id"?: string | null,"id"?: string,"notes"?: string | null,"occurred_on"?: string,"paid_by"?: string | null,"space_id"?: string,"title"?: string,"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "entries_space_id_bill_id_fkey"
      columns: ["space_id","bill_id"]
isOneToOne: false
      referencedRelation: "bills"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "entries_space_id_category_id_fkey"
      columns: ["space_id","category_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "entries_space_id_file_id_fkey"
      columns: ["space_id","file_id"]
isOneToOne: false
      referencedRelation: "files"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "entries_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "entries_space_id_paid_by_fkey"
      columns: ["space_id","paid_by"]
isOneToOne: false
      referencedRelation: "people"
      referencedColumns: ["space_id","id"]
    }
                  ]
                },"event_changes": {
                  Row: {
                    "created_at": string,"created_by": string | null,"deleted_at": string | null,"event_id": string,"id": string,"moved_to_on": string | null,"moved_to_time": string | null,"original_on": string,"skipped": boolean,"space_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"event_id": string,"id"?: string,"moved_to_on"?: string | null,"moved_to_time"?: string | null,"original_on": string,"skipped"?: boolean,"space_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"event_id"?: string,"id"?: string,"moved_to_on"?: string | null,"moved_to_time"?: string | null,"original_on"?: string,"skipped"?: boolean,"space_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "event_changes_space_id_event_id_fkey"
      columns: ["space_id","event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "event_changes_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    }
                  ]
                },"events": {
                  Row: {
                    "created_at": string,"created_by": string | null,"deleted_at": string | null,"ends_on": string | null,"ends_time": string | null,"id": string,"kind": Database["public"]['Enums']["event_kind"],"location": string | null,"notes": string | null,"person_id": string | null,"repeat_every": number,"repeat_unit": Database["public"]['Enums']["repeat_unit"] | null,"repeat_until": string | null,"space_id": string,"starts_on": string,"starts_time": string | null,"time_zone": string | null,"title": string,"updated_at": string,"visibility": Database["public"]['Enums']["visibility"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"ends_on"?: string | null,"ends_time"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["event_kind"],"location"?: string | null,"notes"?: string | null,"person_id"?: string | null,"repeat_every"?: number,"repeat_unit"?: Database["public"]['Enums']["repeat_unit"] | null,"repeat_until"?: string | null,"space_id": string,"starts_on": string,"starts_time"?: string | null,"time_zone"?: string | null,"title": string,"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"ends_on"?: string | null,"ends_time"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["event_kind"],"location"?: string | null,"notes"?: string | null,"person_id"?: string | null,"repeat_every"?: number,"repeat_unit"?: Database["public"]['Enums']["repeat_unit"] | null,"repeat_until"?: string | null,"space_id"?: string,"starts_on"?: string,"starts_time"?: string | null,"time_zone"?: string | null,"title"?: string,"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "events_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "events_space_id_person_id_fkey"
      columns: ["space_id","person_id"]
isOneToOne: false
      referencedRelation: "people"
      referencedColumns: ["space_id","id"]
    }
                  ]
                },"files": {
                  Row: {
                    "created_at": string,"created_by": string | null,"deleted_at": string | null,"id": string,"mime_type": string,"name": string,"path": string,"size_bytes": number,"space_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"id"?: string,"mime_type": string,"name": string,"path"?: never,"size_bytes": number,"space_id": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"id"?: string,"mime_type"?: string,"name"?: string,"path"?: never,"size_bytes"?: number,"space_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "files_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    }
                  ]
                },"invites": {
                  Row: {
                    "accepted_at": string | null,"created_at": string,"created_by": string | null,"deleted_at": string | null,"expires_at": string,"id": string,"person_id": string,"space_id": string,"token_hash": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"expires_at"?: string,"id"?: string,"person_id": string,"space_id": string,"token_hash": string,"updated_at"?: string
                  }
                  Update: {
                    "accepted_at"?: string | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"expires_at"?: string,"id"?: string,"person_id"?: string,"space_id"?: string,"token_hash"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "invites_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invites_space_id_person_id_fkey"
      columns: ["space_id","person_id"]
isOneToOne: false
      referencedRelation: "people"
      referencedColumns: ["space_id","id"]
    }
                  ]
                },"list_items": {
                  Row: {
                    "created_at": string,"created_by": string | null,"deleted_at": string | null,"id": string,"list_id": string,"name": string,"notes": string | null,"position": number,"quantity": number | null,"space_id": string,"ticked_at": string | null,"unit": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"id"?: string,"list_id": string,"name": string,"notes"?: string | null,"position"?: number,"quantity"?: number | null,"space_id": string,"ticked_at"?: string | null,"unit"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"id"?: string,"list_id"?: string,"name"?: string,"notes"?: string | null,"position"?: number,"quantity"?: number | null,"space_id"?: string,"ticked_at"?: string | null,"unit"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "list_items_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "list_items_space_id_list_id_fkey"
      columns: ["space_id","list_id"]
isOneToOne: false
      referencedRelation: "lists"
      referencedColumns: ["space_id","id"]
    }
                  ]
                },"lists": {
                  Row: {
                    "created_at": string,"created_by": string | null,"deleted_at": string | null,"id": string,"name": string,"space_id": string,"updated_at": string,"visibility": Database["public"]['Enums']["visibility"]
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"id"?: string,"name": string,"space_id": string,"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"id"?: string,"name"?: string,"space_id"?: string,"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "lists_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    }
                  ]
                },"people": {
                  Row: {
                    "created_at": string,"created_by": string | null,"deleted_at": string | null,"id": string,"name": string,"role": Database["public"]['Enums']["person_role"],"space_id": string,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"id"?: string,"name": string,"role": Database["public"]['Enums']["person_role"],"space_id": string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"id"?: string,"name"?: string,"role"?: Database["public"]['Enums']["person_role"],"space_id"?: string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "people_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    }
                  ]
                },"purchases": {
                  Row: {
                    "bought_on": string,"created_at": string,"created_by": string | null,"currency": string,"deleted_at": string | null,"entry_id": string | null,"id": string,"list_item_id": string | null,"name": string,"quantity": number,"scan_id": string | null,"shop": string | null,"space_id": string,"total_minor": number,"unit": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bought_on": string,"created_at"?: string,"created_by"?: string | null,"currency": string,"deleted_at"?: string | null,"entry_id"?: string | null,"id"?: string,"list_item_id"?: string | null,"name": string,"quantity"?: number,"scan_id"?: string | null,"shop"?: string | null,"space_id": string,"total_minor": number,"unit"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "bought_on"?: string,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"deleted_at"?: string | null,"entry_id"?: string | null,"id"?: string,"list_item_id"?: string | null,"name"?: string,"quantity"?: number,"scan_id"?: string | null,"shop"?: string | null,"space_id"?: string,"total_minor"?: number,"unit"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "purchases_space_id_entry_id_fkey"
      columns: ["space_id","entry_id"]
isOneToOne: false
      referencedRelation: "entries"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "purchases_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "purchases_space_id_list_item_id_fkey"
      columns: ["space_id","list_item_id"]
isOneToOne: false
      referencedRelation: "list_items"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "purchases_space_id_scan_id_fkey"
      columns: ["space_id","scan_id"]
isOneToOne: false
      referencedRelation: "scans"
      referencedColumns: ["space_id","id"]
    }
                  ]
                },"reminders": {
                  Row: {
                    "bill_id": string | null,"created_at": string,"created_by": string | null,"deleted_at": string | null,"event_id": string | null,"id": string,"minutes_before": number,"next_at": string | null,"person_id": string,"space_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "bill_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"event_id"?: string | null,"id"?: string,"minutes_before"?: number,"next_at"?: string | null,"person_id": string,"space_id": string,"updated_at"?: string
                  }
                  Update: {
                    "bill_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"event_id"?: string | null,"id"?: string,"minutes_before"?: number,"next_at"?: string | null,"person_id"?: string,"space_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reminders_space_id_bill_id_fkey"
      columns: ["space_id","bill_id"]
isOneToOne: false
      referencedRelation: "bills"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "reminders_space_id_event_id_fkey"
      columns: ["space_id","event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "reminders_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "reminders_space_id_person_id_fkey"
      columns: ["space_id","person_id"]
isOneToOne: false
      referencedRelation: "people"
      referencedColumns: ["space_id","id"]
    }
                  ]
                },"scans": {
                  Row: {
                    "attempts": number,"cost_micros": number | null,"created_at": string,"created_by": string | null,"deleted_at": string | null,"document_id": string | null,"entry_id": string | null,"error": string | null,"file_id": string | null,"id": string,"input_tokens": number | null,"kind": Database["public"]['Enums']["scan_kind"],"list_id": string | null,"model": string | null,"output_tokens": number | null,"result": Json | null,"space_id": string,"status": Database["public"]['Enums']["scan_status"],"updated_at": string,"visibility": Database["public"]['Enums']["visibility"]
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"cost_micros"?: number | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"document_id"?: string | null,"entry_id"?: string | null,"error"?: string | null,"file_id"?: string | null,"id"?: string,"input_tokens"?: number | null,"kind"?: Database["public"]['Enums']["scan_kind"],"list_id"?: string | null,"model"?: string | null,"output_tokens"?: number | null,"result"?: Json | null,"space_id": string,"status"?: Database["public"]['Enums']["scan_status"],"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Update: {
                    "attempts"?: number,"cost_micros"?: number | null,"created_at"?: string,"created_by"?: string | null,"deleted_at"?: string | null,"document_id"?: string | null,"entry_id"?: string | null,"error"?: string | null,"file_id"?: string | null,"id"?: string,"input_tokens"?: number | null,"kind"?: Database["public"]['Enums']["scan_kind"],"list_id"?: string | null,"model"?: string | null,"output_tokens"?: number | null,"result"?: Json | null,"space_id"?: string,"status"?: Database["public"]['Enums']["scan_status"],"updated_at"?: string,"visibility"?: Database["public"]['Enums']["visibility"]
                  }
                  Relationships: [
                    {
      foreignKeyName: "scans_space_id_document_id_fkey"
      columns: ["space_id","document_id"]
isOneToOne: false
      referencedRelation: "documents"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "scans_space_id_entry_id_fkey"
      columns: ["space_id","entry_id"]
isOneToOne: false
      referencedRelation: "entries"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "scans_space_id_file_id_fkey"
      columns: ["space_id","file_id"]
isOneToOne: false
      referencedRelation: "files"
      referencedColumns: ["space_id","id"]
    },{
      foreignKeyName: "scans_space_id_fkey"
      columns: ["space_id"]
isOneToOne: false
      referencedRelation: "spaces"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "scans_space_id_list_id_fkey"
      columns: ["space_id","list_id"]
isOneToOne: false
      referencedRelation: "lists"
      referencedColumns: ["space_id","id"]
    }
                  ]
                },"spaces": {
                  Row: {
                    "created_at": string,"created_by": string | null,"currency": string,"deleted_at": string | null,"id": string,"kind": Database["public"]['Enums']["space_kind"],"name": string,"plan": string,"time_zone": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"currency": string,"deleted_at"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["space_kind"],"name": string,"plan"?: string,"time_zone": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"currency"?: string,"deleted_at"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["space_kind"],"name"?: string,"plan"?: string,"time_zone"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_invite":
{ Args: { "token": string }; Returns: string
                           },
"create_invite":
{ Args: { "person_id": string }; Returns: string
                           },
"create_space":
{ Args: { "currency": string,"id": string,"kind"?: Database["public"]['Enums']["space_kind"],"name": string,"person_id": string,"person_name": string,"time_zone": string }; Returns: {
              "created_at": string,
"created_by": string | null,
"currency": string,
"deleted_at": string | null,
"id": string,
"kind": Database["public"]['Enums']["space_kind"],
"name": string,
"plan": string,
"time_zone": string,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "spaces"
        isOneToOne: true
        isSetofReturn: false
      } },
"leave_space":
{ Args: { "space_id": string }; Returns: undefined
                           },
"tick_item":
{ Args: { "item_id": string,"ticked": boolean }; Returns: {
              "created_at": string,
"created_by": string | null,
"deleted_at": string | null,
"id": string,
"list_id": string,
"name": string,
"notes": string | null,
"position": number,
"quantity": number | null,
"space_id": string,
"ticked_at": string | null,
"unit": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "list_items"
        isOneToOne: true
        isSetofReturn: false
      } }
          }
          Enums: {
            "document_type": "bill"|"receipt"|"invoice"|"contract"|"tax"|"insurance"|"identity"|"medical"|"other","event_kind": "appointment"|"birthday"|"anniversary"|"other","money_direction": "in"|"out","person_role": "owner"|"adult"|"child"|"accountant","repeat_unit": "day"|"week"|"month"|"year","scan_kind": "receipt"|"document","scan_status": "waiting"|"reading"|"ready"|"failed"|"confirmed"|"discarded","space_kind": "home"|"company","visibility": "space"|"private"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "document_type": ["bill", "receipt", "invoice", "contract", "tax", "insurance", "identity", "medical", "other"],"event_kind": ["appointment", "birthday", "anniversary", "other"],"money_direction": ["in", "out"],"person_role": ["owner", "adult", "child", "accountant"],"repeat_unit": ["day", "week", "month", "year"],"scan_kind": ["receipt", "document"],"scan_status": ["waiting", "reading", "ready", "failed", "confirmed", "discarded"],"space_kind": ["home", "company"],"visibility": ["space", "private"]
          }
        }
} as const
