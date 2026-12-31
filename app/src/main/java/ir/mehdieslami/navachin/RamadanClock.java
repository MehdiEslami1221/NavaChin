package ir.mehdieslami.navachin;

import java.time.*;
import java.time.chrono.HijrahDate;
import java.time.temporal.ChronoField;
import java.util.LinkedHashMap;
import static java.lang.Math.*;

/** Local solar times at city centres. The moon adjustment affects dates only. */
final class RamadanClock {
    static final class City {
        final String id, fa, en;
        final double lat, lon;
        final ZoneId zone;
        City(String id, String fa, String en, double lat, double lon, String zone) {
            this.id=id; this.fa=fa; this.en=en; this.lat=lat; this.lon=lon;
            this.zone=ZoneId.of(zone);
        }
    }
    static final LinkedHashMap<String,City> CITIES=new LinkedHashMap<>();
    private static void add(String id,String fa,String en,double lat,double lon,String zone){
        CITIES.put(id,new City(id,fa,en,lat,lon,zone));
    }
    private static void iran(String id,String fa,String en,double lat,double lon){
        add(id,fa,en,lat,lon,"Asia/Tehran");
    }
    static {
        iran("tehran","تهران","Tehran",35.689,51.389);
        iran("abadan","آبادان","Abadan",30.348,48.294);
        iran("arak","اراک","Arak",34.092,49.689);
        iran("ardabil","اردبیل","Ardabil",38.249,48.297);
        iran("urmia","ارومیه","Urmia",37.552,45.076);
        iran("esfarayen","اسفراین","Esfarayen",37.076,57.51);
        iran("isfahan","اصفهان","Isfahan",32.654,51.668);
        iran("ahvaz","اهواز","Ahvaz",31.318,48.671);
        iran("ilam","ایلام","Ilam",33.638,46.422);
        iran("babol","بابل","Babol",36.545,52.677);
        iran("bojnord","بجنورد","Bojnord",37.475,57.333);
        iran("bandar","بندرعباس","Bandar Abbas",27.183,56.267);
        iran("bushehr","بوشهر","Bushehr",28.923,50.821);
        iran("birjand","بیرجند","Birjand",32.865,59.221);
        iran("tabriz","تبریز","Tabriz",38.08,46.292);
        iran("chabahar","چابهار","Chabahar",25.29,60.64);
        iran("khorramabad","خرم‌آباد","Khorramabad",33.487,48.356);
        iran("dezful","دزفول","Dezful",32.383,48.401);
        iran("rasht","رشت","Rasht",37.28,49.59);
        iran("zahedan","زاهدان","Zahedan",29.496,60.863);
        iran("zanjan","زنجان","Zanjan",36.673,48.479);
        iran("sari","ساری","Sari",36.565,53.059);
        iran("sabzevar","سبزوار","Sabzevar",36.212,57.681);
        iran("semnan","سمنان","Semnan",35.573,53.397);
        iran("sanandaj","سنندج","Sanandaj",35.314,46.99);
        iran("shahroud","شاهرود","Shahroud",36.418,54.976);
        iran("shahrekord","شهرکرد","Shahrekord",32.326,50.865);
        iran("shiraz","شیراز","Shiraz",29.592,52.584);
        iran("shirvan","شیروان","Shirvan",37.396,57.929);
        iran("qazvin","قزوین","Qazvin",36.269,50.004);
        iran("qom","قم","Qom",34.641,50.876);
        iran("kashan","کاشان","Kashan",33.986,51.409);
        iran("karaj","کرج","Karaj",35.84,50.939);
        iran("kerman","کرمان","Kerman",30.283,57.083);
        iran("kermanshah","کرمانشاه","Kermanshah",34.316,47.065);
        iran("kish","کیش","Kish",26.55,53.98);
        iran("gorgan","گرگان","Gorgan",36.843,54.439);
        iran("mashhad","مشهد","Mashhad",36.298,59.606);
        iran("neyshabur","نیشابور","Neyshabur",36.214,58.796);
        iran("hamadan","همدان","Hamadan",34.799,48.515);
        iran("yasuj","یاسوج","Yasuj",30.668,51.588);
        iran("yazd","یزد","Yazd",31.897,54.357);
        add("najaf","نجف","Najaf",32.0,44.33,"Asia/Baghdad");
        add("kufa","کوفه","Kufa",32.03,44.4,"Asia/Baghdad");
        add("karbala","کربلا","Karbala",32.616,44.025,"Asia/Baghdad");
        add("baghdad","بغداد","Baghdad",33.315,44.366,"Asia/Baghdad");
        add("kabul","کابل","Kabul",34.53,69.17,"Asia/Kabul");
        add("herat","هرات","Herat",34.35,62.2,"Asia/Kabul");
        add("mecca","مکه","Mecca",21.422,39.826,"Asia/Riyadh");
        add("medina","مدینه","Medina",24.468,39.61,"Asia/Riyadh");
        add("dubai","دبی","Dubai",25.2,55.27,"Asia/Dubai");
        add("istanbul","استانبول","Istanbul",41.01,28.98,"Europe/Istanbul");
        add("berlin","برلین","Berlin",52.52,13.405,"Europe/Berlin");
        add("hamburg","هامبورگ","Hamburg",53.55,9.99,"Europe/Berlin");
        add("frankfurt","فرانکفورت","Frankfurt",50.11,8.68,"Europe/Berlin");
        add("munich","مونیخ","Munich",48.137,11.576,"Europe/Berlin");
        add("london","لندن","London",51.507,-.128,"Europe/London");
        add("toronto","تورنتو","Toronto",43.65,-79.38,"America/Toronto");
        add("la","لس‌آنجلس","Los Angeles",34.05,-118.24,"America/Los_Angeles");
    }
    static int shift(int days){return max(-2,min(2,days));}
    static LocalDate local(City c,long at){
        return Instant.ofEpochMilli(at).atZone(c.zone).toLocalDate();
    }
    static int lunar(LocalDate date,int adjustment){
        HijrahDate h=HijrahDate.from(date.plusDays(shift(adjustment)));
        return h.get(ChronoField.MONTH_OF_YEAR)*100+h.get(ChronoField.DAY_OF_MONTH);
    }
    static long minutes(long count){return count*60000L;}
    private static double wrap(double x,double cycle){return x-cycle*floor(x/cycle);}
    // Iterate the Sun's apparent longitude, declination and hour angle at the event.
    // Jafari (Ithna Ashari) convention: Fajr -16°, Maghrib -4°. No polar guess.
    static long event(City c,LocalDate day,double depression,boolean rising){
        double utc=12-c.lon/15+(rising?-6:6),lat=toRadians(c.lat);
        for(int i=0;i<3;i++){
            double d=day.toEpochDay()-10957.5+utc/24;
            double g=toRadians(wrap(357.529+.98560028*d,360));
            double q=wrap(280.459+.98564736*d,360);
            double lambda=toRadians(q+1.915*sin(g)+.020*sin(2*g));
            double eps=toRadians(23.439-.00000036*d);
            double ra=toDegrees(atan2(cos(eps)*sin(lambda),cos(lambda)));
            double eq=(wrap(q-ra+180,360)-180)/15;
            double dec=asin(sin(eps)*sin(lambda));
            double ratio=(-sin(toRadians(depression))-sin(lat)*sin(dec))/(cos(lat)*cos(dec));
            if(abs(ratio)>1)return 0;
            utc=12-c.lon/15-eq+(rising?-1:1)*toDegrees(acos(ratio))/15;
        }
        long time=day.toEpochDay()*86400000L+minutes(round(utc*60));
        return local(c,time).equals(day)?time:0;
    }
    static final class Day {
        final long fajr,rise,set,maghrib,tomorrow;
        final int date;
        final boolean night;
        Day(City city,int shift,long now){
            LocalDate day=local(city,now);
            fajr=event(city,day,16,true);
            rise=event(city,day,.833,true);
            set=event(city,day,.833,false);
            maghrib=event(city,day,4,false);
            tomorrow=event(city,day.plusDays(1),16,true);
            boolean evening=set>0&&now>=set;
            night=evening||now<(fajr!=0?fajr:rise);
            date=lunar(evening?day.plusDays(1):day,shift);
        }
    }
    static final int SAHAR=1,IFTAR=2,PAUSE=4;
    static final class Event {
        final long at,prayer;
        final boolean morning;
        Event(long time,boolean dawn,boolean advance){
            prayer=time; morning=dawn; at=time-(advance?minutes(30):0);
        }
    }
    // Only the fasting civil days are eligible, including the last day's Maghrib.
    static Event next(City c,int adjustment,int mask,long now){
        if(mask==0||c==null)return null;
        int offset=shift(adjustment);
        LocalDate date=local(c,now);
        for(int year=0;year<3;year++){
            HijrahDate h=HijrahDate.from(date.plusDays(offset));
            int y=h.get(ChronoField.YEAR),m=h.get(ChronoField.MONTH_OF_YEAR);
            if(m!=9)date=LocalDate.from(HijrahDate.of(y+(m>9?1:0),9,1)).minusDays(offset);
            for(;lunar(date,offset)/100==9;date=date.plusDays(1)){
                if((mask&(SAHAR|PAUSE))!=0){
                    long time=event(c,date,16,true);
                    Event e=new Event(time,true,(mask&PAUSE)==0);
                    if(time!=0&&e.at>now)return e;
                }
                if((mask&(IFTAR|PAUSE))!=0){
                    long time=event(c,date,4,false);
                    if(time>now)return new Event(time,false,false);
                }
            }
        }
        return null;
    }
}
