package com.taskKpi.mapper;

import com.taskKpi.dto.response.KpiResponse;
import com.taskKpi.entity.KpiRecord;
import com.taskKpi.entity.User;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2025-08-01T17:30:40+0700",
    comments = "version: 1.6.2, compiler: javac, environment: Java 23.0.1 (Oracle Corporation)"
)
@Component
public class KpiMapperImpl implements KpiMapper {

    @Override
    public KpiResponse toResponse(KpiRecord kpiRecord) {
        if ( kpiRecord == null ) {
            return null;
        }

        KpiResponse.KpiResponseBuilder kpiResponse = KpiResponse.builder();

        kpiResponse.email( kpiRecordUserEmail( kpiRecord ) );
        kpiResponse.id( kpiRecord.getId() );
        kpiResponse.month( kpiRecord.getMonth() );
        kpiResponse.year( kpiRecord.getYear() );
        kpiResponse.kpiScore( kpiRecord.getKpiScore() );
        kpiResponse.calculatedAt( kpiRecord.getCalculatedAt() );

        kpiResponse.completionRate( Math.round(kpiRecord.getCompletionRate() * 100.0) / 100.0 );
        kpiResponse.onTimeRate( Math.round(kpiRecord.getOnTimeRate() * 100.0) / 100.0 );
        kpiResponse.highPrioritySuccessRate( Math.round(kpiRecord.getHighPrioritySuccessRate() * 100.0) / 100.0 );
        kpiResponse.name( kpiRecord.getUser().getFirstName() + " " + kpiRecord.getUser().getLastName() );

        return kpiResponse.build();
    }

    private String kpiRecordUserEmail(KpiRecord kpiRecord) {
        User user = kpiRecord.getUser();
        if ( user == null ) {
            return null;
        }
        return user.getEmail();
    }
}
