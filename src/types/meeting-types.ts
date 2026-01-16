export interface MeetingMetadata {
  meetingId: string
  externalMeetingId: string
  mediaRegion: string
}

export interface MeetingAttendee {
  attendeeId: string
  externalUserId: string
  joinToken: string
}

export interface MeetingInfo {
  meeting: MeetingMetadata
  attendees: MeetingAttendee[]
}
