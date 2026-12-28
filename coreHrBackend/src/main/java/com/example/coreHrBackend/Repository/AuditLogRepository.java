package com.example.coreHrBackend.Repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Types;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Repository
@RequiredArgsConstructor
public class AuditLogRepository {

    private final JdbcTemplate jdbcTemplate;

    public int record(Long userId, String action, String entityType, Long entityId, String detailsJson) {
        String sql = "INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details, active_yn) " +
                "VALUES (?, ?, ?, ?, CAST(? AS JSON), TRUE)";

        return jdbcTemplate.update(con -> {
            var ps = con.prepareStatement(sql);
            if (userId != null) {
                ps.setLong(1, userId);
            } else {
                ps.setNull(1, Types.BIGINT);
            }
            ps.setString(2, action);
            if (entityType != null) {
                ps.setString(3, entityType);
            } else {
                ps.setNull(3, Types.VARCHAR);
            }
            if (entityId != null) {
                ps.setLong(4, entityId);
            } else {
                ps.setNull(4, Types.BIGINT);
            }
            if (detailsJson != null && !detailsJson.isBlank()) {
                ps.setString(5, detailsJson);
            } else {
                ps.setString(5, "{}");
            }
            return ps;
        });
    }

    public List<Map<String, Object>> findByEntity(String entityType, long entityId, int limit) {
        String sql = "SELECT id, user_id, action, entity_type, entity_id, details, created_at " +
                "FROM audit_logs " +
                "WHERE entity_type = ? AND entity_id = ? AND active_yn = TRUE " +
                "ORDER BY created_at DESC, id DESC LIMIT ?";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", rs.getLong("id"));
            row.put("userId", rs.getObject("user_id", Long.class));
            row.put("action", rs.getString("action"));
            row.put("entityType", rs.getString("entity_type"));
            row.put("entityId", rs.getObject("entity_id", Long.class));
            row.put("details", rs.getString("details"));
            row.put("createdAt", rs.getTimestamp("created_at"));
            return row;
        }, entityType, entityId, Math.min(Math.max(limit, 1), 200));
    }
}