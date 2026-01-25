To ensure Claude Code can build this without needing external image or audio files (which often breaks simple AI-generated scripts), the most valuable things you can provide are "Bitmask Assets" and "Procedural Audio Data".This allows the AI to embed the graphics and music directly into the code as text, making the final script a single, standalone file that works instantly.Here is the final data package to complete the instructions.1. The "Bitmask" Sprite DataInstead of asking the coder to "load snoopy.png," give it these Binary Grids. The AI can convert these 0s and 1s into pixel data programmatically.Copy-paste this block to Claude:"Use these binary arrays to draw the sprites. 1 is a white pixel, 0 is transparent/background. Scale them up 2x or 3x for visibility."Python# SNOOPY_IDLE (Facing Right) - 16x16 Grid
sprite_idle = [
    "0000000000000000",
    "0000000111110000",
    "0000001111111000",
    "0000011111111100", # Ear starts
    "0000011000111100", # Ear detail (black part as 0)
    "0000011000111100",
    "0000011111111000",
    "0000001111100000", # Neck
    "0000000111000000",
    "0000001111100000", # Body
    "0000011111110000",
    "0000011111110000",
    "0000011111110000",
    "0000001000100000", # Legs
    "0000001000100000",
    "0000011001100000"  # Feet
]

# SPIKE_HAZARD (The Triangle)
sprite_spike = [
    "0000000100000000",
    "0000001110000000",
    "0000010101000000",
    "0000100100100000",
    "0001000100010000",
    "0010000100001000",
    "0111111111111100",
    "0000000000000000"
]
2. The "Procedural Music" ArrayThe background song is "The Entertainer." If you want the AI to generate the sound without needing an MP3 file, give it this Note Frequency Data.Copy-paste this to Claude:"For the background music, do not load a file. Use a synthesizer function (like winsound or pygame.sndarray) to play this sequence of notes. The tempo is fast (160 BPM)."Python# Format: (Note, Duration_in_Seconds)
music_data = [
    ('D4', 0.15), ('E4', 0.15), ('C4', 0.15), ('A3', 0.3),
    ('B3', 0.15), ('G3', 0.15), ('D4', 0.15), ('E4', 0.15), ('C4', 0.15), 
    ('A3', 0.3),  ('B3', 0.15), ('G3', 0.15), ('D4', 0.15), ('E4', 0.15), ('C4', 0.15),
    ('A3', 0.3),  ('B3', 0.15), ('A3', 0.15), ('Ab3', 0.15), ('G3', 0.4),
    # Loop repeats...
]
3. The "State Machine" Logic TableTo prevent the AI from writing "spaghetti code" (messy code), give it this Logic Table which defines exactly what Snoopy can and cannot do. This ensures the game feels "old school" and strict.Current StateInput ActionNew StateCondition/RuleIDLEPress RightWALKMove X + SpeedIDLEPress JumpJUMPOnly if is_grounded == TrueWALKRelease KeyIDLEStop immediately (No sliding)WALKPress JumpJUMPRetain X-velocityJUMP(None)FALLWhen vertical velocity > 0FALLHit GroundIDLEPlay "Land" sound, Snap Y to FloorFALLHit HazardDEADTrigger Death AnimationDEAD(Any Key)RESETWait 2 seconds, then reload Level4. Detailed "Screen Coordinates" for the Video's LayoutTo match the video exactly, give the AI these UI coordinates.Top Bar (Black background): Y = 0 to Y = 30.Score/Level Text: Y = 10, centered, White Text, Font: "Commodore 64" or "Monospace".Game Viewport (Cyan background): Y = 30 to Y = 200.Floor Level: Y = 170 (Snoopy walks on this line).Death Zone: Y > 180 (If Snoopy touches this line in a pit, he dies).