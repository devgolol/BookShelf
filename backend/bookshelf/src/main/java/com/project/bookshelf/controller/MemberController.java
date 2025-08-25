package com.project.bookshelf.controller;

import com.project.bookshelf.Entity.Member;
import com.project.bookshelf.Entity.MemberStatus;
import com.project.bookshelf.dto.MemberDTO;
import com.project.bookshelf.dto.RegisterRequest;
import com.project.bookshelf.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/members")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MemberController {
    
    private final MemberService memberService;
    
    @PostMapping("/register")
    public ResponseEntity<MemberDTO> register(@RequestBody RegisterRequest request) {
        Member member = new Member();
        member.setEmail(request.getEmail());
        member.setPassword(request.getPassword());
        member.setName(request.getName());
        member.setPhone(request.getPhone());
        member.setAddress(request.getAddress());
        
        Member createdMember = memberService.createMember(member);
        return ResponseEntity.status(HttpStatus.CREATED).body(convertToDTO(createdMember));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<MemberDTO> getMember(@PathVariable Long id) {
        Member member = memberService.getMemberById(id);
        return ResponseEntity.ok(convertToDTO(member));
    }
    
    @GetMapping("/email/{email}")
    public ResponseEntity<MemberDTO> getMemberByEmail(@PathVariable String email) {
        Member member = memberService.getMemberByEmail(email);
        return ResponseEntity.ok(convertToDTO(member));
    }
    
    @GetMapping("/code/{memberCode}")
    public ResponseEntity<MemberDTO> getMemberByCode(@PathVariable String memberCode) {
        Member member = memberService.getMemberByMemberCode(memberCode);
        return ResponseEntity.ok(convertToDTO(member));
    }
    
    @GetMapping
    public ResponseEntity<List<MemberDTO>> getAllMembers() {
        List<Member> members = memberService.getAllMembers();
        List<MemberDTO> memberDTOs = members.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(memberDTOs);
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<MemberDTO>> searchMembers(@RequestParam String name) {
        List<Member> members = memberService.searchMembersByName(name);
        List<MemberDTO> memberDTOs = members.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(memberDTOs);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<MemberDTO> updateMember(@PathVariable Long id, @RequestBody MemberDTO memberDTO) {
        Member member = new Member();
        member.setName(memberDTO.getName());
        member.setEmail(memberDTO.getEmail());
        member.setPhone(memberDTO.getPhone());
        member.setAddress(memberDTO.getAddress());
        member.setRole(memberDTO.getRole());
        
        Member updatedMember = memberService.updateMember(id, member);
        return ResponseEntity.ok(convertToDTO(updatedMember));
    }
    
    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> updateMemberStatus(@PathVariable Long id, @RequestParam MemberStatus status) {
        memberService.updateMemberStatus(id, status);
        return ResponseEntity.ok().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMember(@PathVariable Long id) {
        memberService.deleteMember(id);
        return ResponseEntity.noContent().build();
    }
    
    private MemberDTO convertToDTO(Member member) {
        MemberDTO dto = new MemberDTO();
        dto.setId(member.getId());
        dto.setEmail(member.getEmail());
        dto.setName(member.getName());
        dto.setMemberCode(member.getMemberCode());
        dto.setPhone(member.getPhone());
        dto.setAddress(member.getAddress());
        dto.setJoinDate(member.getJoinDate());
        dto.setStatus(member.getStatus());
        dto.setRole(member.getRole());
        dto.setCurrentLoanCount(member.getLoans() != null ? 
            (int) member.getLoans().stream()
                .filter(loan -> loan.getStatus() == com.project.bookshelf.Entity.LoanStatus.BORROWED)
                .count() : 0);
        return dto;
    }
}