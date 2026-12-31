package ir.mehdieslami.navachin;

import java.time.*;
import java.time.chrono.HijrahDate;
import static ir.mehdieslami.navachin.RamadanClock.*;

public class RamadanClockTest {
    private static long noon(City city,LocalDate day){
        return day.atTime(12,0).atZone(city.zone).toInstant().toEpochMilli();
    }
    public static void main(String[] args){
        City c=CITIES.get("tehran");
        assert CITIES.size()>=55;
        assert shift(3)==2 && shift(-7)==-2;
        for(int year=1447;year<=1452;year++){
            LocalDate start=LocalDate.from(HijrahDate.of(year,9,1));
            LocalDate eid=LocalDate.from(HijrahDate.of(year,10,1));
            for(int offset=-2;offset<=2;offset++){
                LocalDate first=start.minusDays(offset),last=eid.minusDays(offset+1);
                Day firstDay=new Day(c,offset,noon(c,first));
                assert firstDay.date==901&&!firstDay.night;
                assert new Day(c,offset,firstDay.fajr-1).night;
                for(int night:new int[]{15,19,21,23}){
                    long sun=event(c,first.plusDays(night-2),.833,false);
                    assert new Day(c,offset,sun-1).date==899+night;
                    assert new Day(c,offset,sun).date==900+night;
                    assert new Day(c,offset,sun).night;
                    assert !new Day(c,offset,noon(c,first.plusDays(night-1))).night;
                }
                assert next(c,offset,0,noon(c,first))==null;
                Event e=next(c,offset,SAHAR|IFTAR,noon(c,first.minusDays(1)));
                assert e.morning&&e.at==firstDay.fajr-minutes(30);
                assert next(c,offset,PAUSE,e.at).at==firstDay.fajr;
                assert next(c,offset,PAUSE,firstDay.fajr).at==firstDay.maghrib;
                assert next(c,offset,IFTAR,e.at).at==firstDay.maghrib;
                Day end=new Day(c,offset,noon(c,last));
                assert new Day(c,offset,end.set).date==1001;
                assert next(c,offset,IFTAR,end.set).at==end.maghrib;
                assert next(c,offset,PAUSE,end.maghrib).at>end.maghrib+300L*86400000;
                assert next(c,offset,SAHAR,end.maghrib).morning;
            }
        }
        LocalDate march=LocalDate.of(2026,3,20);
        Day tehran=new Day(c,0,noon(c,march));
        // Equinox at 35.7°N: check not only order but local time and UTC conversion.
        int f=Instant.ofEpochMilli(tehran.fajr).atZone(c.zone).toLocalTime().toSecondOfDay()/60;
        int m=Instant.ofEpochMilli(tehran.maghrib).atZone(c.zone).toLocalTime().toSecondOfDay()/60;
        assert f>=280&&f<=305&&m>=1090&&m<=1120;
        for(City city:CITIES.values()){
            for(int month=1;month<=12;month++){
                LocalDate sample=LocalDate.of(2027,month,12);
                Day d=new Day(city,0,noon(city,sample));
                assert d.rise>0&&d.rise<d.set&&d.set<d.maghrib;
                assert d.fajr==0||d.fajr<d.rise;
                assert d.tomorrow==0||d.tomorrow>d.maghrib;
            }
        }
        assert event(CITIES.get("berlin"),LocalDate.of(2027,6,21),16,true)==0;
        System.out.println("Ramadan clock passed, "+CITIES.size()+" cities, 6 Hijri years, 5 offsets");
    }
}
