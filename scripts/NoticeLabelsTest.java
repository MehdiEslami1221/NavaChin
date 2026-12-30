package ir.mehdieslami.navachin;

// Host checks only. The system media card and its seek bar belong to Android.
public final class NoticeLabelsTest {
    public static void main(String[] args) {
        NoticeLabels names=new NoticeLabels("Example [MusicViral.ir]","[ MusicViral.ir ]","",
                "Original","Singer","Record",true);
        assert names.artist.equals("Singer")&&names.title.equals("Example")&&names.album.equals("Record");
        names=new NoticeLabels("","<unknown>","","سلام [example.com]","","",false);
        assert names.title.equals("سلام")&&names.artist.equals("خواننده نامشخص");
        assert NoticeLabels.performer("نواچین","NavaChin","خواننده").equals("خواننده");
        names=new NoticeLabels("باران","نواچین","","نمونه - باران","","",false);
        assert names.title.equals("باران")&&names.artist.equals("نمونه");
        names=new NoticeLabels("","","","01 - Artist - Song.mp3","","",true);
        assert names.title.equals("Song")&&names.artist.equals("Artist");
        assert NoticeLabels.directed("12 (باران)").startsWith("\u200f");
        assert NoticeLabels.directed("03 Song (باران)").startsWith("\u200e");
        names=new NoticeLabels("","","","Artist – Title","Artist","",true);
        assert names.title.equals("Title")&&names.artist.equals("Artist");
        for(String[] pair:new String[][]{
            {"Delgir UpMusic","Delgir"},
            {"Erfan Tahmasbi UpMusic","Erfan Tahmasbi"},
            {"Siavash Ghomeyshi @","Siavash Ghomeyshi"},
            {"Mohsen Chavoshi @","Mohsen Chavoshi"},
            {"Siavash Ghomeyshi .Com","Siavash Ghomeyshi"},
            {"Title @MusicViral .Com","Title"},
            {"Delgir (Live) [UpMusics.com]","Delgir (Live)"},
            {"Title - @music_feed","Title"},
            {"آهنگ | آپ موزیک","آهنگ"},
            {"خواننده @ نمونه","خواننده نمونه"},
            {"Singer [www.example.ir]","Singer"},
            {"Title • https://example.net/post/10","Title"},
            {"Song (Remix) - UpMusic.mp3","Song (Remix)"},
            {"AC/DC","AC/DC"},
            {"Music for Two","Music for Two"},
            {"R.E.M.","R.E.M."},
            {"Live at Home","Live at Home"},
            {"UpMusic",""}
        })assert NoticeLabels.clean(pair[0]).equals(pair[1]):pair[0];
        assert NoticeLabels.duration(84000,false).equals("\u2066۰۱:۲۴\u2069");
        assert NoticeLabels.duration(200000,true).equals("\u206603:20\u2069");
        assert NoticeLabels.duration(3701000,true).equals("\u20661:01:41\u2069");
        assert NoticeLabels.duration(0,false).isEmpty()&&NoticeLabels.duration(-1,true).isEmpty();
    }
}
