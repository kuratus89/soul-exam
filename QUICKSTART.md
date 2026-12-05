# Quick Start Guide - Soul Exam

## Getting Started

### 1. Local Testing

Open `index.html` in your browser:
```bash
# Using Python (Python 3)
python -m http.server 8000

# Or using Node.js http-server
npx http-server

# Then visit: http://localhost:8000
```

### 2. First Steps in Soul Exam

1. **Dashboard (Home)**
   - You'll see an empty state with "Add Your First Exam" button
   - Click to create your first exam

2. **Add Your First Exam**
   - Tag: "CBSE Class 10" (or your board/class)
   - Subject: "Mathematics" (or your subject)
   - Date: Select exam date
   - Time: Select exam time
   - Optional dates: Add practicals, admit card, pre-board, result dates

3. **Add Chapters**
   - Click "Add Chapter" on exam detail page
   - Enter chapter name: "Real Numbers", "Polynomials", etc.
   - Chapters can appear in multiple exams

4. **Mark Progress**
   - Check the checkbox next to each chapter as you complete it
   - Watch progress bar update in real-time
   - Track your study streak automatically

5. **View Today's Plan**
   - Click "Today" in navigation
   - Get smart recommendations based on:
     - Exam dates (prioritizes urgent exams)
     - Chapter frequency (prioritizes chapters in multiple exams)
   - Mark chapters done right from the recommendations

6. **Monitor Progress**
   - **Analytics**: See readiness scores, charts, and velocity
   - **Dates**: View all important dates in timeline
   - **Exams**: See all exams grouped by tag

### 3. Advanced Features

#### Export to Calendar
- Go to any exam or Analytics page
- Click "Export to Calendar" to download .ics file
- Import into Google Calendar, Outlook, or Apple Calendar

#### Backup Your Data
- Settings > Export Data
- Save JSON file to your computer
- Share or archive as needed

#### Restore Data
- Settings > Import Data
- Select previously exported JSON file
- Data merges with existing data

#### Change Theme
- Click moon icon in header for dark theme
- Click sun icon for light theme
- Theme persists automatically

### 4. Smart Algorithm Explained

**What to Study Today**
```
Priority = (Exam Urgency × 0.6) + (Chapter Frequency × 0.4)

Higher score = Study this first
```

**Readiness Score**
```
Readiness = (Completion % × 0.7) + (Time Buffer × 0.3)

Considers both how much you've completed AND how much time is left
```

### 5. Understanding Warnings

**Green Warning: Looking Good**
- No critical issues detected
- Keep the pace going

**Yellow Warning: Attention Needed**
- Consider this exam (1-2 weeks away)
- Behind schedule (readiness < 70%)
- Or pace slower than needed

**Red Warning: Act Now**
- Exams very close (within 3 days)
- Behind schedule (readiness < 50%, exam < 14 days)
- Or pace significantly behind

### 6. Tips for Success

1. **Add all exams upfront**
   - Then add chapters incrementally
   - Don't overwhelm yourself

2. **Be consistent**
   - Mark chapters as you complete them
   - Even small progress builds your streak

3. **Follow recommendations**
   - Soul Exam prioritizes intelligently
   - Study what it recommends for best results

4. **Track important dates**
   - Don't miss practicals or admit card release
   - Calendar export helps with reminders

5. **Review progress regularly**
   - Weekly check: Are you on pace?
   - Adjust if behind schedule

### 7. Example Workflow

```
Day 1:
- Add 2 exams (Math, Physics) for March 15
- Add 5 chapters per subject
- Dashboard shows countdown

Day 2:
- Complete 2 chapters (Math Ch1, Ch2)
- Study streak: 1 day
- Progress: 20% Math

Day 3:
- Check "Today" for recommendations
- Study highest priority chapter
- Mark 1 more complete
- Streak: 2 days

Week 2:
- Review Analytics
- Check readiness (should be 50%+)
- Export to calendar
- Share with study group if desired

Week 3:
- Monitor warnings
- If behind, adjust pace
- Focus on urgent chapters first
```

### 8. Data Privacy

- All data stored ONLY in your browser
- No cloud sync, no servers
- Your data is 100% private
- Use Export feature for backup

### 9. Browser Requirements

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### 10. Troubleshooting

**Q: Data disappeared**
- A: Check if you're in private/incognito mode
- A: Clear localStorage might have reset it
- A: Import from backup JSON if available

**Q: Theme not persisting**
- A: Enable localStorage in browser settings
- A: Try a different browser

**Q: Charts not showing**
- A: Wait 1-2 seconds for Chart.js to load
- A: Refresh the page
- A: Try different browser

**Q: Export button not working**
- A: Check browser popup/download settings
- A: Try a different browser
- A: Check if localStorage has data

### 11. Contact & Support

For issues or suggestions:
- Check TESTING.md for known behaviors
- Review README.md for feature details
- Check BUILD_LOG.md for implementation notes

---

Happy studying with Soul Exam!
